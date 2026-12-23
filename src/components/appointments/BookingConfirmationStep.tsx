import { APPOINTMENT_TYPES, CLINIC_TIME_LABEL, formatDay } from "@/lib/schedule";
import { Button } from "../ui/button";
import DoctorInfo, { type Provider } from "./DoctorInfo";

interface Props {
  doctor: Provider;
  date: string;
  time: string;
  typeId: string;
  isBooking: boolean;
  onBack: () => void;
  onConfirm: () => void;
}

export default function BookingConfirmationStep({
  doctor,
  date,
  time,
  typeId,
  isBooking,
  onBack,
  onConfirm,
}: Props) {
  const type = APPOINTMENT_TYPES.find((item) => item.id === typeId);
  if (!type) return null;
  const details = [
    ["Visit", type.name],
    ["Date", formatDay(date)],
    ["Time", `${time} · ${CLINIC_TIME_LABEL}`],
    ["Duration", `${type.duration} minutes`],
    ["Location", "Opticare Center"],
    ["Visit fee", type.price],
  ];
  return (
    <section className="mx-auto max-w-2xl rounded-3xl border bg-white p-5 shadow-sm sm:p-8">
      <h2 className="mb-6 text-2xl font-semibold tracking-tight">Review your appointment</h2>
      <DoctorInfo doctor={doctor} />
      <dl className="my-6 space-y-4 border-y py-6 text-sm sm:text-base">
        {details.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-muted-foreground">
        You can reschedule or cancel online at least 24 hours before your appointment.
      </p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
        <Button variant="outline" className="h-12" disabled={isBooking} onClick={onBack}>
          Edit visit
        </Button>
        <Button className="h-12 grow" disabled={isBooking} onClick={onConfirm}>
          {isBooking ? "Booking…" : "Confirm booking"}
        </Button>
      </div>
    </section>
  );
}
