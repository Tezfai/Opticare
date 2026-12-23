import { afterEach, describe, expect, it, vi } from "vitest";
import { appointmentCalendar } from "../src/lib/calendar";
import { bookingDays } from "../src/lib/schedule";
import { parsePlan, providerOpening, rememberPlan, takePlan } from "../src/lib/visit-plan";

vi.hoisted(() => vi.stubEnv("NEXT_PUBLIC_CLINIC_TIME_ZONE", "America/New_York"));

describe("guest preference handoff", () => {
  const now = new Date("2026-12-24T04:45Z");
  const plan = { typeId: "checkup", date: bookingDays(now)[0], preference: "Afternoon" } as const;
  const saved = { ...plan, created: now.getTime() };

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("restores valid preferences once and strips extra fields", () => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
    const store = new Map<string, string>();
    vi.stubGlobal("sessionStorage", {
      getItem: (key: string) => store.get(key),
      removeItem: (key: string) => store.delete(key),
      setItem: (key: string, value: string) => store.set(key, value),
    });
    const untrusted = { ...plan, email: "private@example.test", notes: "private" };
    expect(rememberPlan(untrusted)).toBe(true);
    expect([...store.values()][0]).not.toContain("private");
    expect(takePlan()).toEqual(plan);
    expect(takePlan()).toBeNull();
  });

  it("rejects expired, future, invalid and tampered values", () => {
    for (const override of [
      { created: now.getTime() - 30 * 60_000 },
      { created: now.getTime() + 1 },
      { created: null },
      { date: "2026-12-23" },
      { typeId: "other" },
      { preference: "Midnight" },
    ])
      expect(parsePlan(JSON.stringify({ ...saved, ...override }), now)).toBeNull();
    expect(parsePlan("{", now)).toBeNull();
    expect(parsePlan(null, now)).toBeNull();
    expect(parsePlan(JSON.stringify({ ...saved, price: 1 }), now)).toEqual(plan);
  });

  it("rejects a day that rolled off the clinic calendar during login", () => {
    expect(parsePlan(JSON.stringify(saved), new Date("2026-12-24T05:01Z"))).toBeNull();
  });

  it("can fall back to the ordinary booking flow when storage is blocked", () => {
    vi.stubGlobal("sessionStorage", undefined);
    expect(rememberPlan(plan)).toBe(false);
    expect(takePlan()).toBeNull();
  });
});

describe("calendar download", () => {
  const visit = {
    id: "abc",
    version: Date.parse("2026-02-01T15:00Z"),
    time: "10:30",
    duration: 45,
  };
  it.each([
    ["2026-03-07", "153000", "161500"],
    ["2026-03-08", "143000", "151500"],
    ["2026-10-31", "143000", "151500"],
    ["2026-11-01", "153000", "161500"],
  ])("exports the actual start and end instants for %s", (date, start, end) => {
    const event = appointmentCalendar({ ...visit, date });
    const day = date.replaceAll("-", "");
    expect(event).toContain(`DTSTART:${day}T${start}Z\r\nDTEND:${day}T${end}Z`);
    expect(event.endsWith("END:VCALENDAR\r\n")).toBe(true);
  });

  it("keeps a stable UID across changes and omits sensitive text", () => {
    const input = {
      ...visit,
      date: "2026-12-26",
      doctorName: "Private",
      reason: "Private",
      patientEmail: "Private",
    };
    const event = appointmentCalendar(input);
    const update = appointmentCalendar({
      ...input,
      time: "14:00",
      version: input.version + 60_000,
    });
    expect(event).not.toContain("Private");
    expect(event).toContain("UID:abc@opticare");
    expect(update).toContain("UID:abc@opticare");
    expect(update).toContain("LAST-MODIFIED:20260201T150100Z");
    expect(update).toContain("CLASS:PRIVATE");
  });
});

describe("preferred openings", () => {
  it("ranks preferred times ahead of alternatives or full days", () => {
    expect(providerOpening(["09:00", "14:00", "15:00"], "Afternoon")).toEqual({
      rank: 0,
      first: "14:00",
      count: 2,
    });
    expect(providerOpening(["09:30"], "Afternoon")).toEqual({ rank: 1, first: "09:30", count: 0 });
    expect(providerOpening([], "Any time").rank).toBe(2);
    expect(providerOpening(null, "Morning").first).toBeUndefined();
  });
});
