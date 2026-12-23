"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "../admin";
import { prisma } from "../prisma";
import { sendConfirmation } from "../resend";
import { APPOINTMENT_TYPES, bookingDays, canCancel, openSlots, visitDuration } from "../schedule";
import { getPatient } from "./users";

const visitFields = {
  id: true,
  date: true,
  updatedAt: true,
  time: true,
  status: true,
  duration: true,
  reason: true,
  doctor: { select: { name: true, gender: true, phone: true } },
} satisfies Prisma.AppointmentSelect;

type Visit = Prisma.AppointmentGetPayload<{ select: typeof visitFields }>;

function serialize({ doctor, updatedAt, ...visit }: Visit) {
  return {
    ...visit,
    version: updatedAt.getTime(),
    date: visit.date.toISOString().slice(0, 10),
    duration: visitDuration(visit),
    doctorName: doctor.name,
    doctorGender: doctor.gender,
    doctorPhone: doctor.phone,
  };
}

async function signedInId() {
  const { userId } = await auth();
  if (!userId) throw new Error("Sign in required");
  return userId;
}

export async function getAppointments() {
  await requireAdmin();
  const visits = await prisma.appointment.findMany({
    select: { ...visitFields, user: { select: { firstName: true, lastName: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });
  return visits.map(({ user, ...visit }) => ({
    ...serialize(visit),
    patientName: [user.firstName, user.lastName].filter(Boolean).join(" "),
    patientEmail: user.email,
  }));
}

export async function getUserAppointments() {
  const clerkId = await signedInId();
  const visits = await prisma.appointment.findMany({
    where: { user: { clerkId } },
    select: visitFields,
    orderBy: [{ date: "asc" }, { time: "asc" }],
  });
  return visits.map(serialize);
}

const day = z.string().refine((value) => bookingDays().includes(value));
const startTime = z.string().regex(/^\d{2}:\d{2}$/);
const selection = z.object({
  doctorId: z.string().min(1).max(128),
  date: day,
  typeId: z.string(),
});
const booking = selection.extend({ time: startTime });
const target = z.object({
  id: z.string().min(1).max(128),
  version: z.number().int().min(0).max(8640000000000000),
});
const newDay = target.extend({ date: day });
const move = newDay.extend({ time: startTime });

// PostgreSQL serializable isolation protects both calendars, including conflicts
// with concurrent bookings at other start times or with different providers.
async function serializable<T>(work: (db: Prisma.TransactionClient) => Promise<T>) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await prisma.$transaction(work, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      });
    } catch (error) {
      if (
        attempt < 2 &&
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034"
      )
        continue;
      throw error;
    }
  }
}

async function availableTimes(
  db: Prisma.TransactionClient,
  clerkId: string,
  doctorId: string,
  date: string,
  duration: number,
  exceptId?: string,
) {
  const doctor = await db.doctor.findUnique({
    where: { id: doctorId },
    select: { isActive: true },
  });
  if (!doctor?.isActive) return null;
  const busy = await db.appointment.findMany({
    where: {
      date: new Date(date),
      status: { in: ["CONFIRMED", "COMPLETED"] },
      OR: [{ doctorId }, { user: { clerkId } }],
      ...(exceptId ? { id: { not: exceptId } } : {}),
    },
    select: { time: true, duration: true, reason: true },
  });
  return openSlots(duration, busy);
}

export async function getAvailableTimes(input: z.infer<typeof selection>) {
  const clerkId = await signedInId();
  const { doctorId, date, typeId } = selection.parse(input);
  const service = APPOINTMENT_TYPES.find((type) => type.id === typeId);
  if (!service) return [];
  return (await availableTimes(prisma, clerkId, doctorId, date, service.duration)) ?? [];
}

export async function bookAppointment(input: z.infer<typeof booking>) {
  const clerkId = await signedInId();
  const parsed = booking.safeParse(input);
  if (!parsed.success) return { error: "invalid" } as const;
  const { date, time, doctorId, typeId } = parsed.data;
  const service = APPOINTMENT_TYPES.find((type) => type.id === typeId);
  if (!service) return { error: "invalid" } as const;
  const patient = await getPatient();
  const visit = await serializable(async (tx) => {
    const times = await availableTimes(tx, clerkId, doctorId, date, service.duration);
    if (!times?.includes(time)) return null;
    return tx.appointment.create({
      data: {
        userId: patient.id,
        doctorId,
        date: new Date(date),
        time,
        reason: service.name,
        duration: service.duration,
      },
      select: visitFields,
    });
  });

  if (!visit) return { error: "unavailable" } as const;
  const appointment = serialize(visit);
  const emailSent = await sendConfirmation(patient.verifiedEmail, appointment, service);
  revalidatePath("/dashboard");
  return { appointment, emailSent } as const;
}

// A tab opened before a reschedule must never change the new time by accident.
function ownedVisit(clerkId: string, { id, version }: z.infer<typeof target>) {
  return { id, user: { clerkId }, status: "CONFIRMED", updatedAt: new Date(version) } as const;
}

async function replacementTimes(
  db: Prisma.TransactionClient,
  clerkId: string,
  input: z.infer<typeof newDay>,
) {
  const visit = await db.appointment.findFirst({
    where: ownedVisit(clerkId, input),
    select: { ...visitFields, doctorId: true },
  });
  if (!visit || !canCancel(serialize(visit))) return { error: "changed" } as const;
  const times = await availableTimes(
    db,
    clerkId,
    visit.doctorId,
    input.date,
    visitDuration(visit),
    visit.id,
  );
  if (!times) return { error: "inactive" } as const;
  const sameDay = visit.date.getTime() === new Date(input.date).getTime();
  return { slots: times.filter((slot) => !sameDay || slot !== visit.time) } as const;
}

export async function getRescheduleTimes(input: z.infer<typeof newDay>) {
  const clerkId = await signedInId();
  const parsed = newDay.safeParse(input);
  if (!parsed.success) return { error: "invalid", slots: undefined } as const;
  return replacementTimes(prisma, clerkId, parsed.data);
}

export async function rescheduleAppointment(input: z.infer<typeof move>) {
  const clerkId = await signedInId();
  const parsed = move.safeParse(input);
  if (!parsed.success) return { error: "invalid" } as const;
  const { date, time } = parsed.data;
  const result = await serializable(async (tx) => {
    const available = await replacementTimes(tx, clerkId, parsed.data);
    if (available.error) return available;
    if (!available.slots.includes(time)) return { error: "unavailable" } as const;
    // A single conditional update preserves the visit ID and never releases
    // the original slot unless the replacement can commit.
    const visit = await tx.appointment.update({
      where: ownedVisit(clerkId, parsed.data),
      data: { date: new Date(date), time },
      select: visitFields,
    });
    return { appointment: serialize(visit) } as const;
  });

  if (result.error) return result;
  const { appointment } = result;
  revalidatePath("/dashboard");
  const patient = await currentUser().catch(() => null);
  const primary = patient?.primaryEmailAddress;
  const email =
    patient?.id === clerkId && primary?.verification?.status === "verified"
      ? primary.emailAddress
      : null;
  const service = APPOINTMENT_TYPES.find((type) => type.name === appointment.reason);
  const emailSent = await sendConfirmation(
    email,
    appointment,
    {
      name: service?.name ?? "Eye appointment",
      duration: appointment.duration,
      price: service?.price,
    },
    appointment.version,
  );
  return { appointment, emailSent } as const;
}

export async function cancelAppointment(input: z.infer<typeof target>) {
  const clerkId = await signedInId();
  const where = ownedVisit(clerkId, target.parse(input));
  const visit = await prisma.appointment.findFirst({ where, select: visitFields });
  if (!visit || !canCancel(serialize(visit))) return false;
  const changed = await prisma.appointment.updateMany({
    where,
    data: { status: "CANCELLED" },
  });
  revalidatePath("/dashboard");
  return changed.count === 1;
}

export async function updateAppointmentStatus(input: {
  id: string;
  status: "CONFIRMED" | "COMPLETED";
}) {
  await requireAdmin();
  const { id, status } = z
    .object({
      id: z.string().min(1),
      status: z.enum(["CONFIRMED", "COMPLETED"]),
    })
    .parse(input);
  // Never reopen a cancelled appointment. Its time may already have been taken.
  await prisma.appointment.update({
    where: { id, status: { not: "CANCELLED" } },
    data: { status },
  });
  revalidatePath("/dashboard");
}
