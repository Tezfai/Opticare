// Dates are calendar days at the clinic. Prisma stores the day at UTC midnight
// and the local start time separately in HH:mm format.
export const CLINIC_ZONE = process.env.NEXT_PUBLIC_CLINIC_TIME_ZONE || "America/New_York";

export const CLINIC_TIME_LABEL =
  new Intl.DateTimeFormat("en-US", {
    timeZone: CLINIC_ZONE,
    timeZoneName: "longGeneric",
  })
    .formatToParts()
    .find((part) => part.type === "timeZoneName")?.value ?? CLINIC_ZONE;

export const APPOINTMENT_TYPES = [
  { id: "checkup", name: "Comprehensive Eye Exam", duration: 60, price: "$120" },
  { id: "vision-screening", name: "Vision Screening", duration: 45, price: "$90" },
  { id: "consultation", name: "Eye-Care Consultation", duration: 30, price: "$75" },
  { id: "emergency", name: "Urgent Eye Visit", duration: 30, price: "$150" },
];

const clinicClock = new Intl.DateTimeFormat("en-US", {
  timeZone: CLINIC_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function clinicNow(now: Date) {
  const parts = Object.fromEntries(
    clinicClock.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`;
}

// Convert a daytime clinic slot to an instant without relying on the browser's
// time zone. Re-evaluate the offset at the result in case the date crosses DST.
export function clinicInstant(date: string, time: string) {
  const wallTime = `${date} ${time}`;
  const asUtc = (value: string) => Date.parse(`${value.replace(" ", "T")}:00Z`);
  const target = asUtc(wallTime);
  let stamp = target;
  for (let attempt = 0; attempt < 3; attempt++) {
    const local = clinicNow(new Date(stamp));
    if (local === wallTime) return new Date(stamp);
    stamp += target - asUtc(local);
  }
  throw new RangeError("Invalid clinic time");
}

export function bookingDays(now = new Date()) {
  const today = clinicNow(now).slice(0, 10);
  const day = new Date(today);
  return Array.from({ length: 5 }, () => {
    day.setUTCDate(day.getUTCDate() + 1);
    return day.toISOString().slice(0, 10);
  });
}

export function formatDay(day: string, short = false) {
  return new Date(day).toLocaleDateString("en-US", {
    timeZone: "UTC",
    weekday: short ? "short" : "long",
    month: short ? "short" : "long",
    day: "numeric",
    year: short ? undefined : "numeric",
  });
}

export function isUpcoming(
  visit: { date: string; time: string; status: string },
  now = new Date(),
) {
  return visit.status === "CONFIRMED" && `${visit.date} ${visit.time}` >= clinicNow(now);
}

export function canCancel(visit: { date: string; time: string; status: string }, now = new Date()) {
  // Start times have minute precision. Round the cutoff up, never down.
  const minute = 60_000;
  return isUpcoming(visit, new Date(Math.ceil(now.getTime() / minute) * minute + 24 * 60 * minute));
}

type Reservation = { time: string; duration: number; reason: string | null };

export function visitDuration(visit: Reservation) {
  // Older bookings used the schema's 30-minute default for every exam.
  const service = APPOINTMENT_TYPES.find((type) => type.name === visit.reason);
  return Math.max(visit.duration, service?.duration ?? 0);
}

const sessions = [
  [9, 12],
  [14, 17],
];

export function openSlots(duration: number, reservations: Reservation[]) {
  const busy = reservations.map((visit) => {
    const [hour, minute] = visit.time.split(":").map(Number);
    const start = hour * 60 + minute;
    return { start, end: start + visitDuration(visit) };
  });

  const times: string[] = [];
  for (const [open, close] of sessions) {
    for (let start = open * 60; start + duration <= close * 60; start += 30) {
      if (busy.some((slot) => start < slot.end && slot.start < start + duration)) continue;
      times.push(
        `${String(Math.floor(start / 60)).padStart(2, "0")}:${start % 60 === 0 ? "00" : "30"}`,
      );
    }
  }
  return times;
}
