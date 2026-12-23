import { Prisma } from "@prisma/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  bookAppointment,
  cancelAppointment,
  getAppointments,
  getAvailableTimes,
  getRescheduleTimes,
  getUserAppointments,
  rescheduleAppointment,
  updateAppointmentStatus,
} from "../src/lib/actions/appointments";
import {
  createDoctor,
  getAvailableDoctors,
  getDoctors,
  updateDoctor,
} from "../src/lib/actions/doctors";
import { isAdmin } from "../src/lib/admin";
import { appointmentCalendar } from "../src/lib/calendar";

const mocks = vi.hoisted(() => {
  const db = {
    appointment: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      updateMany: vi.fn(),
      update: vi.fn(),
    },
    doctor: { findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), findMany: vi.fn() },
    user: { upsert: vi.fn() },
    $transaction: vi.fn(),
  };
  return { db, auth: vi.fn(), currentUser: vi.fn(), send: vi.fn() };
});

vi.mock("@clerk/nextjs/server", () => ({ auth: mocks.auth, currentUser: mocks.currentUser }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("../src/lib/prisma", () => ({ prisma: mocks.db }));
vi.mock("../src/lib/resend", () => ({ sendConfirmation: mocks.send }));

const db = mocks.db;
const email = { emailAddress: "patient@example.test", verification: { status: "verified" } };
const input = { doctorId: "doctor", typeId: "checkup", date: "2026-12-26", time: "10:00" };
const target = { id: "booking", version: Date.parse("2026-12-22T12:00Z") };
const move = { ...target, date: input.date, time: "10:30" };
const visit = {
  updatedAt: new Date(target.version),
  doctorId: "doctor",
  id: "booking",
  date: new Date(input.date),
  time: "10:00",
  status: "CONFIRMED",
  duration: 60,
  reason: "Comprehensive Eye Exam",
  doctor: { name: "Example", gender: "MALE", phone: "" },
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-23T15:00Z"));
  vi.stubEnv("ADMIN_EMAIL", "Admin@example.test");
  mocks.auth.mockResolvedValue({ userId: "member" });
  mocks.currentUser.mockResolvedValue({
    id: "member",
    primaryEmailAddress: email,
    emailAddresses: [email],
  });
  db.user.upsert.mockResolvedValue({ id: "patient" });
  db.doctor.findUnique.mockResolvedValue({ isActive: true });
  db.appointment.findMany.mockResolvedValue([]);
  db.$transaction.mockImplementation((fn) => fn(db));
  db.appointment.create.mockResolvedValue(visit);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("server permissions", () => {
  it("requires a verified matching admin address and a configured administrator", async () => {
    const address = { emailAddress: "admin@example.test", verification: { status: "unverified" } };
    mocks.currentUser.mockResolvedValue({ emailAddresses: [address] });
    expect(await isAdmin()).toBe(false);
    address.verification.status = "verified";
    expect(await isAdmin()).toBe(true);
    vi.stubEnv("ADMIN_EMAIL", "");
    expect(await isAdmin()).toBe(false);
  });

  it("blocks non-admin reads and writes at the action boundary", async () => {
    const doctor = {
      name: "Test",
      email: "d@example.test",
      phone: "",
      specialty: "Test",
      isActive: true,
      gender: "MALE" as const,
    };
    for (const action of [
      () => getAppointments(),
      () => getDoctors(),
      () => createDoctor(doctor),
      () => updateDoctor({ ...doctor, id: "doctor" }),
      () => updateAppointmentStatus({ id: "booking", status: "COMPLETED" }),
    ]) {
      await expect(action()).rejects.toThrow("Administrator access required");
    }
    expect(db.appointment.findMany).not.toHaveBeenCalled();
    expect(db.appointment.update).not.toHaveBeenCalled();
    expect(db.doctor.create).not.toHaveBeenCalled();
    expect(db.doctor.update).not.toHaveBeenCalled();
  });

  it("requires a session to read or change visits", async () => {
    mocks.auth.mockResolvedValue({ userId: null });
    await expect(getUserAppointments()).rejects.toThrow();
    await expect(getAvailableDoctors()).rejects.toThrow();
    await expect(bookAppointment(input)).rejects.toThrow();
    await expect(getAvailableTimes(input)).rejects.toThrow();
    await expect(cancelAppointment(target)).rejects.toThrow();
    await expect(getRescheduleTimes(move)).rejects.toThrow();
    await expect(rescheduleAppointment(move)).rejects.toThrow();
    expect(db.$transaction).not.toHaveBeenCalled();
  });

  it("scopes both cancellation queries to the patient and protects the status", async () => {
    db.appointment.findFirst.mockResolvedValue(visit);
    db.appointment.updateMany.mockResolvedValue({ count: 1 });
    expect(await cancelAppointment(target)).toBe(true);
    const filter = {
      id: "booking",
      user: { clerkId: "member" },
      status: "CONFIRMED",
      updatedAt: visit.updatedAt,
    };
    expect(db.appointment.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: filter }),
    );
    expect(db.appointment.updateMany).toHaveBeenCalledWith({
      where: { ...filter, status: "CONFIRMED" },
      data: { status: "CANCELLED" },
    });
  });

  it("does not cancel another patient's visit or one inside the cutoff", async () => {
    db.appointment.findFirst
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ ...visit, date: new Date("2026-12-23") });
    expect(await cancelAppointment(target)).toBe(false);
    expect(await cancelAppointment(target)).toBe(false);
    expect(db.appointment.updateMany).not.toHaveBeenCalled();
  });
});

describe("booking", () => {
  it("uses the same 45 minutes for a screening in the database, confirmation, email and calendar", async () => {
    db.appointment.create.mockImplementation(({ data }) => ({ ...visit, ...data }));
    const result = await bookAppointment({ ...input, typeId: "vision-screening" });
    if (result.error) throw new Error(result.error);
    expect(db.appointment.create.mock.calls[0][0].data.duration).toBe(45);
    expect(result.appointment).toMatchObject({ reason: "Vision Screening", duration: 45 });
    expect(mocks.send.mock.calls[0][2]).toMatchObject({ duration: 45, price: "$90" });
    const event = appointmentCalendar(result.appointment);
    const starts = event.match(/DTSTART:\d+T(\d\d)(\d\d)/);
    const ends = event.match(/DTEND:\d+T(\d\d)(\d\d)/);
    if (!starts || !ends) throw new Error("Missing calendar times");
    const elapsed =
      (Number(ends[1]) - Number(starts[1])) * 60 + Number(ends[2]) - Number(starts[2]);
    expect((elapsed + 1440) % 1440).toBe(45);
  });

  it("rejects invalid dates, unknown services and out-of-hours starts", async () => {
    for (const override of [
      { date: "2026-12-22" },
      { date: "2027-01-01" },
      { typeId: "other" },
      { time: "10:10" },
      { time: "16:30" },
    ]) {
      expect(await bookAppointment({ ...input, ...override })).toHaveProperty("error");
    }
    expect(db.appointment.create).not.toHaveBeenCalled();
  });

  it("denies inactive providers and fails closed on availability errors", async () => {
    db.doctor.findUnique.mockResolvedValueOnce({ isActive: false });
    expect(await bookAppointment(input)).toEqual({ error: "unavailable" });
    db.appointment.findMany.mockRejectedValue(new Error("offline"));
    await expect(getAvailableTimes(input)).rejects.toThrow("offline");
    expect(db.appointment.create).not.toHaveBeenCalled();
  });

  it("checks both schedules again after a concurrent write", async () => {
    db.$transaction.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError("conflict", { code: "P2034", clientVersion: "6" }),
    );
    db.appointment.findMany.mockResolvedValue([{ time: "10:30", duration: 30, reason: null }]);
    expect(await bookAppointment(input)).toEqual({ error: "unavailable" });
    expect(db.$transaction).toHaveBeenCalledTimes(2);
    expect(db.$transaction).toHaveBeenCalledWith(expect.any(Function), {
      isolationLevel: "Serializable",
    });
    expect(db.appointment.findMany.mock.calls[0][0].where).toEqual({
      date: visit.date,
      status: { in: ["CONFIRMED", "COMPLETED"] },
      OR: [{ doctorId: "doctor" }, { user: { clerkId: "member" } }],
    });
    expect(db.appointment.create).not.toHaveBeenCalled();
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("uses server pricing and duration, and preserves a booking when email fails", async () => {
    mocks.send.mockResolvedValue(false);
    const untrusted = { ...input, duration: 1, price: "$0", userId: "other" };
    const result = await bookAppointment(untrusted);
    expect(db.appointment.create.mock.calls[0][0].data).toMatchObject({
      userId: "patient",
      duration: 60,
      reason: visit.reason,
    });
    expect(result.appointment?.id).toBe("booking");
    expect(result.emailSent).toBe(false);
    expect(mocks.send).toHaveBeenCalledWith(
      email.emailAddress,
      result.appointment,
      expect.objectContaining({ price: "$120" }),
    );
  });
});

describe("rescheduling", () => {
  beforeEach(() => {
    db.appointment.findFirst.mockResolvedValue(visit);
    db.appointment.update.mockResolvedValue({ ...visit, time: move.time, updatedAt: new Date() });
  });

  it("scopes the read by ownership and version, allowing partial overlap with the original exam only", async () => {
    const result = await getRescheduleTimes(move);
    expect(db.appointment.findFirst.mock.calls[0][0].where).toEqual({
      user: { clerkId: "member" },
      id: visit.id,
      updatedAt: visit.updatedAt,
      status: "CONFIRMED",
    });
    expect(db.appointment.findMany.mock.calls[0][0].where).toEqual({
      OR: [{ doctorId: "doctor" }, { user: { clerkId: "member" } }],
      date: visit.date,
      id: { not: visit.id },
      status: { in: ["CONFIRMED", "COMPLETED"] },
    });
    expect(result.slots).not.toContain(visit.time);
    expect(result.slots).toContain("10:30");
    expect((await getRescheduleTimes({ ...move, date: "2026-12-25" })).slots).toContain(visit.time);
  });

  it("does not write or notify for a missing, stale, or locked visit", async () => {
    db.appointment.findFirst
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ ...visit, date: new Date("2026-12-24"), time: "09:30" });
    expect(await rescheduleAppointment(move)).toEqual({ error: "changed" });
    expect(await rescheduleAppointment(move)).toEqual({ error: "changed" });
    expect(db.appointment.update).not.toHaveBeenCalled();
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("rejects inactive providers, repeated times and invalid starts", async () => {
    db.doctor.findUnique.mockResolvedValueOnce({ isActive: false });
    expect(await rescheduleAppointment(move)).toEqual({ error: "inactive" });
    for (const override of [
      { time: visit.time },
      { time: "11:30" },
      { date: "2026-12-29" },
      { version: -1 },
    ]) {
      expect(await rescheduleAppointment({ ...move, ...override })).toHaveProperty("error");
    }
    expect(db.appointment.update).not.toHaveBeenCalled();
  });

  it("preserves the original appointment if the replacement becomes unavailable", async () => {
    db.$transaction.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError("conflict", { code: "P2034", clientVersion: "6" }),
    );
    db.appointment.findFirst.mockResolvedValue({ ...visit, duration: 30 });
    db.appointment.findMany.mockResolvedValue([{ time: "11:00", duration: 30, reason: null }]);
    expect(await rescheduleAppointment(move)).toEqual({ error: "unavailable" });
    expect(db.$transaction).toHaveBeenCalledTimes(2);
    expect(db.appointment.update).not.toHaveBeenCalled();
    expect(db.appointment.updateMany).not.toHaveBeenCalled();
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("moves the same row under serializable isolation and uses only server details for email", async () => {
    mocks.send.mockResolvedValue(false);
    const result = await rescheduleAppointment({
      ...move,
      ...{ doctorId: "intruder", duration: 1, userId: "other" },
    });
    if (result.error) throw new Error(result.error);
    expect(result.appointment).toMatchObject({ id: visit.id, date: move.date, time: move.time });
    expect(result.emailSent).toBe(false);
    expect(db.$transaction).toHaveBeenCalledWith(expect.any(Function), {
      isolationLevel: "Serializable",
    });
    expect(db.appointment.update).toHaveBeenCalledWith({
      where: {
        id: visit.id,
        updatedAt: visit.updatedAt,
        user: { clerkId: "member" },
        status: "CONFIRMED",
      },
      data: { date: visit.date, time: move.time },
      select: expect.any(Object),
    });
    expect(db.appointment.create).not.toHaveBeenCalled();
    expect(mocks.send).toHaveBeenCalledWith(
      email.emailAddress,
      result.appointment,
      {
        duration: 60,
        name: visit.reason,
        price: "$120",
      },
      Date.now(),
    );
  });

  it("never sends a changed time to an unverified address", async () => {
    mocks.currentUser.mockResolvedValue({
      id: "member",
      primaryEmailAddress: { ...email, verification: { status: "unverified" } },
    });
    await rescheduleAppointment(move);
    expect(mocks.send.mock.calls[0][0]).toBeNull();
  });
});

describe("comparing provider schedules", () => {
  it("combines this patient's conflicts with each provider's own visits without returning reservations", async () => {
    const busy = { reason: null, time: "09:00", duration: 45 };
    db.doctor.findMany.mockResolvedValue([
      { id: "first", appointments: [busy] },
      { id: "second", appointments: [] },
    ]);
    db.appointment.findMany.mockResolvedValue([{ ...busy, time: "10:30" }]);
    const doctors = await getAvailableDoctors(input);
    expect(doctors[0].slots?.[0]).toBe("14:00");
    expect(doctors[1].slots?.[0]).toBe("09:00");
    expect(doctors[1].slots).not.toContain("10:00");
    expect(doctors[0]).not.toHaveProperty("appointments");
    expect(db.appointment.findMany.mock.calls[0][0].where.user).toEqual({ clerkId: "member" });
    expect(db.doctor.findMany.mock.calls[0][0].where).toEqual({ isActive: true });
    expect(db.doctor.findMany).toHaveBeenCalledTimes(1);
  });

  it("does not fetch visit information for a plain directory search", async () => {
    db.doctor.findMany.mockResolvedValue([{ id: "provider" }]);
    expect(await getAvailableDoctors()).toEqual([{ id: "provider", slots: null }]);
    expect(db.appointment.findMany).not.toHaveBeenCalled();
    expect(db.doctor.findMany.mock.calls[0][0].select).not.toHaveProperty("appointments");
  });
});
