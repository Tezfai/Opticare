import { clinicInstant } from "./schedule";

interface CalendarVisit {
  id: string;
  date: string;
  time: string;
  version: number;
  duration: number;
}

function timestamp(date: Date) {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d+Z$/, "Z");
}

// Keep the exported event generic. No patient name, visit reason or provider.
export function appointmentCalendar(visit: CalendarVisit) {
  const start = clinicInstant(visit.date, visit.time);
  const end = new Date(start.getTime() + visit.duration * 60_000);
  const modified = timestamp(new Date(visit.version));
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Opticare//Appointments//EN",
    "BEGIN:VEVENT",
    `UID:${encodeURIComponent(visit.id)}@opticare`,
    `DTSTAMP:${modified}`,
    `LAST-MODIFIED:${modified}`,
    `DTSTART:${timestamp(start)}`,
    `DTEND:${timestamp(end)}`,
    "SUMMARY:Eye appointment",
    "LOCATION:Opticare Center",
    "CLASS:PRIVATE",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
