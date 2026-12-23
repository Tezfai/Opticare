import { APPOINTMENT_TYPES, bookingDays } from "./schedule";

export type Preference = "Any time" | "Morning" | "Afternoon";
export const preferences: Preference[] = ["Any time", "Morning", "Afternoon"];
export type VisitPlan = { typeId: string; date: string; preference: Preference };

const planKey = "opticare.visit-plan.v1";
const lifetime = 30 * 60_000;

export function parsePlan(raw: string | null, now = new Date()): VisitPlan | null {
  if (!raw) return null;
  try {
    const { typeId, date, preference, created } = JSON.parse(raw);
    const age = now.getTime() - created;
    if (
      !Number.isFinite(created) ||
      age < 0 ||
      age >= lifetime ||
      !APPOINTMENT_TYPES.some((item) => item.id === typeId) ||
      !preferences.includes(preference) ||
      !bookingDays(now).includes(date)
    )
      return null;
    return { typeId, date, preference };
  } catch {
    return null;
  }
}

export function rememberPlan({ typeId, date, preference }: VisitPlan) {
  try {
    sessionStorage.setItem(
      planKey,
      JSON.stringify({ typeId, date, preference, created: Date.now() }),
    );
    return true;
  } catch {
    return false;
  }
}

export function takePlan() {
  try {
    const raw = sessionStorage.getItem(planKey);
    sessionStorage.removeItem(planKey);
    return parsePlan(raw);
  } catch {
    return null;
  }
}

export function providerOpening(slots: string[] | null, preference: Preference) {
  const matching = slots?.filter(
    (slot) =>
      preference === "Any time" || (preference === "Morning" ? slot < "12:00" : slot >= "12:00"),
  );
  return {
    first: matching?.[0] ?? slots?.[0],
    rank: matching?.length ? 0 : slots?.length ? 1 : 2,
    count: matching?.length ?? 0,
  };
}
