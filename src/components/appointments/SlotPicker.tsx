import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CLINIC_TIME_LABEL } from "@/lib/schedule";
import type { Preference } from "@/lib/visit-plan";
import { DayPicker } from "./VisitOptions";

type Props = {
  date: string;
  time: string;
  onDate: (day: string) => void;
  onTime: (time: string) => void;
  slots?: string[];
  unavailable?: boolean;
  checking: boolean;
  failed: boolean;
  retry: () => void;
  preference?: Preference;
};

export default function SlotPicker({
  date,
  time,
  onDate,
  onTime,
  slots,
  unavailable,
  checking,
  failed,
  retry,
  preference = "Any time",
}: Props) {
  const sessions = [
    { name: "Morning", icon: Sun, times: slots?.filter((slot) => slot < "12:00") },
    { name: "Afternoon", icon: Moon, times: slots?.filter((slot) => slot >= "12:00") },
  ];
  if (preference === "Afternoon") sessions.reverse();
  return (
    <>
      <DayPicker date={date} onDate={onDate} />
      <p className="mb-3 mt-5 text-sm text-muted-foreground">All times in {CLINIC_TIME_LABEL}</p>
      <div aria-live="polite" className="mb-6 space-y-4 text-sm">
        {checking ? (
          "Checking availability…"
        ) : failed ? (
          <>
            Couldn’t load times.{" "}
            <Button variant="link" onClick={retry}>
              Try again
            </Button>
          </>
        ) : unavailable ? null : !slots ? (
          "Choose a visit type and date to see available times."
        ) : !slots.length ? (
          "No openings for this visit. Try another day."
        ) : (
          sessions.map(({ name, icon: Icon, times }) =>
            times?.length ? (
              <div key={name}>
                <p className="mb-2 flex items-center gap-2 font-medium">
                  <Icon size={16} className="text-primary" />
                  {name}
                  {name === preference && <span className="text-xs text-primary">Preferred</span>}
                </p>
                <div className="grid grid-cols-3 gap-2 min-[500px]:grid-cols-5 md:grid-cols-3 lg:grid-cols-5">
                  {times.map((slot) => (
                    <Button
                      key={slot}
                      variant={time === slot ? "default" : "outline"}
                      aria-pressed={time === slot}
                      onClick={() => onTime(slot)}
                      className="h-10 px-1.5 tabular-nums"
                    >
                      {slot}
                    </Button>
                  ))}
                </div>
              </div>
            ) : name === preference ? (
              <p key={name}>No {name.toLowerCase()} openings. Other times are available below.</p>
            ) : null,
          )
        )}
      </div>
    </>
  );
}
