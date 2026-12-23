import { describe, expect, it, vi } from "vitest";
import { bookingDays, canCancel, formatDay, isUpcoming, openSlots } from "../src/lib/schedule";

vi.hoisted(() => vi.stubEnv("NEXT_PUBLIC_CLINIC_TIME_ZONE", "America/New_York"));

describe("clinic calendar", () => {
  it("starts tomorrow in the clinic time zone even across years", () => {
    expect(bookingDays(new Date("2027-01-01T03:00Z"))).toEqual([
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
      "2027-01-04",
      "2027-01-05",
    ]);
    expect(formatDay("2027-01-01")).toBe("Friday, January 1, 2027");
  });

  it("omits past times and non-confirmed visits", () => {
    const now = new Date("2026-07-04T14:00Z");
    const visit = { status: "CONFIRMED", date: "2026-07-04", time: "10:30" };
    expect(isUpcoming(visit, now)).toBe(true);
    expect(isUpcoming({ ...visit, time: "09:30" }, now)).toBe(false);
    expect(isUpcoming({ ...visit, status: "CANCELLED" }, now)).toBe(false);
    expect(isUpcoming({ ...visit, status: "COMPLETED" }, now)).toBe(false);
  });

  it("enforces 24 elapsed hours even when daylight saving starts", () => {
    const visit = { status: "CONFIRMED", date: "2026-03-08", time: "10:00" };
    expect(canCancel(visit, new Date("2026-03-07T14:00:00Z"))).toBe(true);
    expect(canCancel(visit, new Date("2026-03-07T14:00:01Z"))).toBe(false);
  });
});

describe("overlap checks", () => {
  it("offers half-hour starts without crossing lunch or closing time", () => {
    expect(openSlots(30, [])).toHaveLength(12);
    expect(openSlots(60, [])).toEqual([
      "09:00",
      "09:30",
      "10:00",
      "10:30",
      "11:00",
      "14:00",
      "14:30",
      "15:00",
      "15:30",
      "16:00",
    ]);
    expect(openSlots(45, [])).not.toContain("11:30");
  });

  it("blocks partial overlaps on either side while allowing adjacent visits", () => {
    const times = openSlots(45, [{ time: "10:00", duration: 45, reason: null }]);
    expect(times).toContain("09:00");
    expect(times).not.toContain("09:30");
    expect(times).not.toContain("10:00");
    expect(times).not.toContain("10:30");
    expect(times).toContain("11:00");
  });

  it("honors the full duration of legacy exams", () => {
    const times = openSlots(30, [
      { time: "14:00", duration: 30, reason: "Comprehensive Eye Exam" },
    ]);
    expect(times).not.toContain("14:30");
    expect(times).toContain("15:00");
  });
});
