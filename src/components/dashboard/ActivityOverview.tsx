"use client";

import { CalendarDays, Clock3, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import CalendarButton from "@/components/appointments/CalendarButton";
import RescheduleDialog from "@/components/appointments/RescheduleDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  type PatientVisit,
  useCancelAppointment,
  useUserAppointments,
} from "@/hooks/use-appointment";
import { CLINIC_TIME_LABEL, canCancel, formatDay, isUpcoming } from "@/lib/schedule";
import { doctorAvatar } from "@/lib/utils";

function VisitCard({ visit, upcoming }: { visit: PatientVisit; upcoming: boolean }) {
  const cancel = useCancelAppointment();
  const when = `${formatDay(visit.date)} · ${visit.time}`;
  const [weekday, month, day] = formatDay(visit.date, true).replace(",", "").split(" ");
  return (
    <li className="rounded-3xl border bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-4 sm:gap-5">
          <div
            aria-hidden="true"
            className="flex w-16 shrink-0 flex-col items-center rounded-2xl bg-accent py-2 text-xs font-medium text-primary"
          >
            {weekday}
            <span className="text-2xl font-semibold">{day}</span>
            {month}
          </div>
          <div>
            <p className="font-semibold">{formatDay(visit.date)}</p>
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
              <Clock3 size={15} />
              {visit.time} · {CLINIC_TIME_LABEL}
            </p>
            <p className="text-sm text-muted-foreground">Opticare Center</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Image alt="" src={doctorAvatar(visit.doctorGender)} width={52} height={52} />
          <div>
            <h3 className="font-semibold">{visit.doctorName}</h3>
            <p className="text-sm text-muted-foreground">
              {visit.reason} · {visit.duration} min
            </p>
            {visit.doctorPhone && upcoming && (
              <a
                href={`tel:${visit.doctorPhone.replace(/[^\d+]/g, "")}`}
                className="mt-1 inline-flex items-center gap-1.5 text-sm text-primary"
              >
                <Phone size={13} />
                {visit.doctorPhone}
              </a>
            )}
          </div>
        </div>
        {!upcoming && (
          <span className="rounded-full bg-muted px-3 py-1 text-sm font-medium">
            {visit.status === "CANCELLED"
              ? "Cancelled"
              : visit.status === "COMPLETED"
                ? "Completed"
                : "Past visit"}
          </span>
        )}
      </div>
      {upcoming && (
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t pt-5">
          <CalendarButton visit={visit} />
          {canCancel(visit) ? (
            <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
              <RescheduleDialog visit={visit} />
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    className="text-muted-foreground hover:bg-red-50 hover:text-destructive"
                    disabled={cancel.isPending}
                  >
                    {cancel.isPending ? "Cancelling…" : "Cancel visit"}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-white">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Cancel this appointment?</AlertDialogTitle>
                    <AlertDialogDescription>
                      {visit.doctorName} · {when}. Cancelling releases this time for someone else.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep appointment</AlertDialogCancel>
                    <AlertDialogAction
                      variant="destructive"
                      onClick={() => cancel.mutate({ id: visit.id, version: visit.version })}
                    >
                      Yes, cancel visit
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          ) : (
            <span className="text-sm text-muted-foreground">Contact your provider for changes</span>
          )}
        </div>
      )}
    </li>
  );
}

export default function ActivityOverview({ memberSince }: { memberSince: string }) {
  const { data: visits = [], isLoading, isError, refetch } = useUserAppointments();
  const now = new Date();
  const upcoming = visits.filter((v) => isUpcoming(v, now));
  const history = visits.filter((v) => !isUpcoming(v, now)).reverse();
  return (
    <section id="visits" className="scroll-mt-32">
      <h2 className="mb-4 text-2xl font-semibold tracking-tight">My appointments</h2>
      {isLoading ? (
        <Skeleton className="h-40" aria-label="Loading visits" />
      ) : isError ? (
        <div role="alert">
          Couldn’t load your appointments.{" "}
          <Button variant="link" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <>
          <Tabs defaultValue="upcoming">
            <TabsList className="mb-3">
              <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
              <TabsTrigger value="history">History ({history.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="upcoming">
              {upcoming.length ? (
                <ul className="space-y-3">
                  {upcoming.map((visit) => (
                    <VisitCard key={visit.id} visit={visit} upcoming />
                  ))}
                </ul>
              ) : (
                <div className="rounded-3xl border bg-white p-10 text-center">
                  <CalendarDays className="mx-auto mb-4 size-8 text-primary" />
                  <p className="font-medium">No upcoming appointments</p>
                  <Button asChild variant="link">
                    <Link href="/appointments">Book a visit</Link>
                  </Button>
                </div>
              )}
            </TabsContent>
            <TabsContent value="history">
              {history.length ? (
                <ul className="space-y-3">
                  {history.map((visit) => (
                    <VisitCard key={visit.id} visit={visit} upcoming={false} />
                  ))}
                </ul>
              ) : (
                <p className="rounded-2xl border bg-white p-8 text-center text-muted-foreground">
                  No past or cancelled visits yet.
                </p>
              )}
            </TabsContent>
          </Tabs>
          <p className="mt-5 text-sm text-muted-foreground">
            {visits.filter((v) => v.status === "COMPLETED").length} completed · {visits.length}{" "}
            total · Member since {memberSince}
          </p>
        </>
      )}
    </section>
  );
}
