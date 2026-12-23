import { ArrowRight } from "lucide-react";
import { useAvailableTimes } from "@/hooks/use-appointment";
import type { Preference } from "@/lib/visit-plan";
import { Button } from "../ui/button";
import DoctorInfo, { type Provider } from "./DoctorInfo";
import SlotPicker from "./SlotPicker";
import { ServicePicker } from "./VisitOptions";

interface Props {
  doctor: Provider;
  date: string;
  time: string;
  typeId: string;
  preference: Preference;
  onDate: (date: string) => void;
  onTime: (time: string) => void;
  onType: (id: string) => void;
  onBack: () => void;
  onContinue: () => void;
}

export default function TimeSelectionStep({
  doctor,
  date,
  time,
  typeId,
  preference,
  onDate,
  onTime,
  onType,
  onBack,
  onContinue,
}: Props) {
  const { data: slots, isFetching, isError, refetch } = useAvailableTimes(doctor.id, date, typeId);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <DoctorInfo doctor={doctor} />
        <Button variant="link" onClick={onBack}>
          Change provider
        </Button>
      </div>
      <div className="grid gap-5 md:grid-cols-[.9fr_1.1fr]">
        <div className="space-y-3 rounded-3xl border bg-white p-5 sm:p-7">
          <h2 className="mb-5 text-xl font-semibold">Visit type</h2>
          <ServicePicker typeId={typeId} onType={onType} />
        </div>
        <div className="flex flex-col rounded-3xl border bg-white p-5 sm:p-7">
          <h2 className="mb-5 text-xl font-semibold">Date &amp; time</h2>
          <SlotPicker
            date={date}
            time={time}
            onDate={onDate}
            onTime={onTime}
            slots={slots}
            checking={isFetching}
            failed={isError}
            retry={refetch}
            preference={preference}
          />
          <Button
            className="mt-auto h-12"
            disabled={isFetching || isError || !slots?.includes(time)}
            onClick={onContinue}
          >
            Review booking <ArrowRight />
          </Button>
        </div>
      </div>
    </section>
  );
}
