"use server";

import { auth } from "@clerk/nextjs/server";
import type { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "../admin";
import { prisma } from "../prisma";
import { APPOINTMENT_TYPES, bookingDays, openSlots } from "../schedule";
import { doctorAvatar } from "../utils";

const doctorSchema = z.object({
  name: z.string().trim().min(1).max(150),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().max(40),
  specialty: z.string().trim().min(1).max(150),
  gender: z.enum(["MALE", "FEMALE"]),
  isActive: z.boolean(),
});

type DoctorInput = z.infer<typeof doctorSchema>;

export async function getDoctors() {
  await requireAdmin();
  const doctors = await prisma.doctor.findMany({
    include: { _count: { select: { appointments: true } } },
    orderBy: { createdAt: "desc" },
  });
  return doctors.map(({ _count, ...doctor }) => ({
    ...doctor,
    appointmentCount: _count.appointments,
  }));
}

export async function createDoctor(input: DoctorInput) {
  await requireAdmin();
  const data = doctorSchema.parse(input);
  await prisma.doctor.create({ data: { ...data, imageUrl: doctorAvatar(data.gender) } });
  revalidatePath("/admin");
}

export async function updateDoctor(input: DoctorInput & { id: string }) {
  await requireAdmin();
  const { id, ...data } = doctorSchema.extend({ id: z.string().min(1) }).parse(input);
  await prisma.doctor.update({ where: { id }, data });
  revalidatePath("/admin");
}

const directory = {
  where: { isActive: true },
  select: { id: true, name: true, specialty: true, bio: true, gender: true, phone: true },
  orderBy: { name: "asc" },
} as const;

export async function getAvailableDoctors(plan?: { date: string; typeId: string }) {
  const { userId } = await auth();
  if (!userId) throw new Error("Sign in required");
  if (!plan) {
    const doctors = await prisma.doctor.findMany(directory);
    return doctors.map((doctor) => ({ ...doctor, slots: null }));
  }
  const { date, typeId } = z
    .object({
      date: z.string().refine((value) => bookingDays().includes(value)),
      typeId: z.string(),
    })
    .parse(plan);
  const service = APPOINTMENT_TYPES.find((item) => item.id === typeId);
  if (!service) throw new Error("Unknown visit type");

  // Fetch the same day for the whole directory in a batch. Only return
  // possible start times, never the underlying appointments.
  const conflicts = {
    where: { date: new Date(date), status: { in: ["CONFIRMED", "COMPLETED"] } },
    select: { time: true, duration: true, reason: true },
  } satisfies Prisma.AppointmentFindManyArgs;
  const [doctors, patient] = await Promise.all([
    prisma.doctor.findMany({
      ...directory,
      select: { ...directory.select, appointments: conflicts },
    }),
    prisma.appointment.findMany({
      ...conflicts,
      where: { ...conflicts.where, user: { clerkId: userId } },
    }),
  ]);

  return doctors.map(({ appointments, ...doctor }) => ({
    ...doctor,
    slots: openSlots(service.duration, [...appointments, ...patient]),
  }));
}
