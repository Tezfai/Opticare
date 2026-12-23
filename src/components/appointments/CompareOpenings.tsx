import { CalendarSearch, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { APPOINTMENT_TYPES, bookingDays, CLINIC_TIME_LABEL, formatDay } from "@/lib/schedule";
import type { VisitPlan } from "@/lib/visit-plan";
import { DayPicker, PreferencePicker, ServicePicker } from "./VisitOptions";

interface Props {
  plan: VisitPlan | null;
  onPlan: (value: VisitPlan | null) => void;
}

export default function CompareOpenings({ plan, onPlan }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<VisitPlan>(
    plan ?? { typeId: APPOINTMENT_TYPES[0].id, date: bookingDays()[0], preference: "Any time" },
  );
  const service = APPOINTMENT_TYPES.find((type) => type.id === plan?.typeId);
  const edit = () => {
    if (plan) setDraft(plan);
    setEditing(true);
  };

  if (editing) {
    return (
      <div className="space-y-5 rounded-3xl border bg-white p-5 sm:p-7">
        <h2 className="text-xl font-semibold">Compare openings</h2>
        <ServicePicker
          typeId={draft.typeId}
          onType={(typeId) => setDraft({ ...draft, typeId })}
          wide
        />
        <DayPicker date={draft.date} onDate={(date) => setDraft({ ...draft, date })} />
        <PreferencePicker
          preference={draft.preference}
          onChange={(preference) => setDraft({ ...draft, preference })}
        />
        <div className="flex items-center gap-2">
          <Button
            className="h-11"
            onClick={() => {
              onPlan(draft);
              setEditing(false);
            }}
          >
            Show openings
          </Button>
          <Button variant="ghost" onClick={() => setEditing(false)}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/15 bg-[#f2eeff] p-5">
      {plan && service ? (
        <>
          <div>
            <p className="font-semibold">
              {service.name} · {service.price}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatDay(plan.date, true)} · {plan.preference} · {CLINIC_TIME_LABEL}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={edit}>
              <SlidersHorizontal />
              Edit plan
            </Button>
            <Button variant="ghost" onClick={() => onPlan(null)}>
              Clear plan
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="flex items-center gap-3 font-medium">
            <CalendarSearch className="shrink-0 text-primary" />
            Have a day in mind?
          </p>
          <Button variant="outline" onClick={edit}>
            Compare openings
          </Button>
        </>
      )}
    </div>
  );
}
