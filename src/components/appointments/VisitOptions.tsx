import { Check, Clock3, Eye, Glasses, MessagesSquare, Zap } from "lucide-react";
import { APPOINTMENT_TYPES, bookingDays, formatDay } from "@/lib/schedule";
import { type Preference, preferences } from "@/lib/visit-plan";

const icons: Record<string, typeof Eye> = {
  checkup: Eye,
  "vision-screening": Glasses,
  consultation: MessagesSquare,
  emergency: Zap,
};

export function ServicePicker({
  typeId,
  onType,
  wide = false,
}: {
  typeId: string;
  onType: (id: string) => void;
  wide?: boolean;
}) {
  return (
    <div className={`grid gap-3 ${wide ? "sm:grid-cols-2" : ""}`}>
      {APPOINTMENT_TYPES.map((type) => {
        const Icon = icons[type.id] ?? Eye;
        return (
          <button
            type="button"
            key={type.id}
            aria-pressed={type.id === typeId}
            onClick={() => onType(type.id)}
            className="group flex w-full items-center gap-3 rounded-2xl border bg-white p-3.5 text-left text-sm font-medium transition-colors hover:border-primary/50 aria-pressed:border-primary aria-pressed:bg-[#f8f6ff] aria-pressed:shadow-[0_0_0_1px_var(--primary)] sm:p-4"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-primary group-aria-pressed:bg-primary group-aria-pressed:text-white">
              <Icon size={21} />
            </span>
            <span className="flex-1">
              {type.name}
              <span className="mt-1 flex items-center gap-1.5 text-[13px] font-normal text-muted-foreground">
                <Clock3 size={13} /> {type.duration} min
              </span>
            </span>
            <span className="font-semibold text-primary">{type.price}</span>
          </button>
        );
      })}
    </div>
  );
}

export function DayPicker({ date, onDate }: { date: string; onDate: (value: string) => void }) {
  return (
    <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
      {bookingDays().map((day) => {
        const [weekday, month, number] = formatDay(day, true).replace(",", "").split(" ");
        return (
          <button
            key={day}
            type="button"
            aria-label={formatDay(day)}
            aria-pressed={day === date}
            onClick={() => onDate(day)}
            className="flex flex-col items-center gap-0.5 rounded-xl border bg-white px-1 py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white sm:py-3 sm:text-sm"
          >
            {weekday}
            <span className="text-xl font-semibold tabular-nums tracking-tight sm:text-2xl">
              {number}
            </span>
            {month}
          </button>
        );
      })}
    </div>
  );
}

export function PreferencePicker({
  preference,
  onChange,
}: {
  preference: Preference;
  onChange: (value: Preference) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {preferences.map((item) => (
        <button
          key={item}
          type="button"
          aria-pressed={item === preference}
          className="flex items-center gap-1.5 rounded-full border px-3 py-2 text-[13px] font-medium hover:border-primary/50 aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:text-primary sm:px-4 sm:text-sm"
          onClick={() => onChange(item)}
        >
          {item === preference && <Check size={14} />} {item}
        </button>
      ))}
    </div>
  );
}
