import { ArrowRight, Phone, Search } from "lucide-react";
import { useState } from "react";
import { useAvailableDoctors } from "@/hooks/use-doctors";
import { providerOpening, type VisitPlan } from "@/lib/visit-plan";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import CompareOpenings from "./CompareOpenings";
import { DoctorCardsLoading } from "./DoctorCardsLoading";
import DoctorInfo, { type Provider } from "./DoctorInfo";

export default function DoctorSelectionStep({
  onSelect,
  plan,
  onPlan,
}: {
  plan: VisitPlan | null;
  onPlan: (value: VisitPlan | null) => void;
  onSelect: (doctor: Provider) => void;
}) {
  const [search, setSearch] = useState("");
  const {
    data: doctors = [],
    isLoading,
    isError,
    refetch,
  } = useAvailableDoctors(plan ? { date: plan.date, typeId: plan.typeId } : undefined);
  const matches = doctors
    .filter(({ name, specialty }) =>
      `${name} ${specialty}`.toLowerCase().includes(search.trim().toLowerCase()),
    )
    .map((doctor) => ({
      doctor,
      opening: providerOpening(doctor.slots, plan?.preference ?? "Any time"),
    }))
    .sort(
      (a, b) =>
        a.opening.rank - b.opening.rank ||
        (a.opening.first ?? "").localeCompare(b.opening.first ?? ""),
    );

  return (
    <section className="space-y-6">
      <CompareOpenings plan={plan} onPlan={onPlan} />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">Choose your eye doctor</h2>
        <div className="relative w-full sm:w-80">
          <Search size={18} className="absolute left-4 top-3 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search by name or specialty"
            placeholder="Search by name or specialty"
            className="h-11 rounded-full bg-white pl-11"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>
      {isLoading ? (
        <DoctorCardsLoading />
      ) : isError ? (
        <div role="alert" className="space-y-4">
          <p>We couldn’t load providers.</p>
          <Button onClick={() => refetch()}>Retry</Button>
        </div>
      ) : !matches.length ? (
        <div
          className="rounded-2xl border bg-white p-10 text-center text-muted-foreground"
          aria-live="polite"
        >
          {!doctors.length ? (
            "No providers are accepting appointments right now."
          ) : (
            <>
              No matching providers.{" "}
              <Button variant="link" onClick={() => setSearch("")}>
                Clear search
              </Button>
            </>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {matches.map(({ doctor, opening }) => (
            <button
              type="button"
              key={doctor.id}
              onClick={() => onSelect(doctor)}
              className="group flex flex-col gap-5 rounded-3xl border bg-white p-6 text-left shadow-sm transition hover:border-primary/50 hover:shadow-lg"
            >
              <DoctorInfo doctor={doctor} />
              {doctor.bio && (
                <span className="text-sm leading-relaxed text-muted-foreground">{doctor.bio}</span>
              )}
              {doctor.phone && (
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone size={15} />
                  {doctor.phone}
                </span>
              )}
              {plan && (
                <span className="mt-auto text-sm font-medium">
                  {opening.rank === 0 ? (
                    <span className="text-emerald-700">
                      {opening.count}{" "}
                      {plan.preference === "Any time" ? "" : plan.preference.toLowerCase()}{" "}
                      {opening.count === 1 ? "opening" : "openings"} · From {opening.first}
                    </span>
                  ) : opening.first ? (
                    <span className="text-muted-foreground">Other times from {opening.first}</span>
                  ) : (
                    <span className="text-muted-foreground">No openings this day</span>
                  )}
                </span>
              )}
              <span className="mt-auto flex w-full items-center justify-between border-t pt-4 text-sm font-semibold text-primary">
                {plan && !opening.first ? "Check other days" : "Choose a time"}
                <ArrowRight size={17} />
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
