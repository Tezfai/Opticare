import { Skeleton } from "../ui/skeleton";

export function DoctorCardsLoading() {
  return (
    <div aria-busy="true" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <span className="sr-only">Loading providers…</span>
      {["first", "second", "third"].map((key) => (
        <Skeleton key={key} className="h-48 rounded-3xl" />
      ))}
    </div>
  );
}
