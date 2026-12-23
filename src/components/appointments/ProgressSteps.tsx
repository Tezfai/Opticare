import { Check } from "lucide-react";

export default function ProgressSteps({ currentStep }: { currentStep: number }) {
  return (
    <ol aria-label="Booking steps" className="my-8 grid grid-cols-3 gap-2 sm:gap-4">
      {["Provider", "Visit & time", "Review"].map((label, i) => (
        <li
          key={label}
          aria-current={i + 1 === currentStep ? "step" : undefined}
          className={`flex items-center gap-1.5 border-b-2 pb-4 text-xs font-semibold sm:gap-3 sm:text-base ${currentStep > i ? "border-primary text-primary" : "text-muted-foreground"}`}
        >
          <span
            className={`grid size-5 shrink-0 place-items-center rounded-full text-[11px] sm:size-8 sm:text-sm ${currentStep > i ? "bg-primary text-white" : "bg-[#e9e7f2]"}`}
          >
            {currentStep > i + 1 ? <Check size={14} /> : i + 1}
          </span>
          {label}
        </li>
      ))}
    </ol>
  );
}
