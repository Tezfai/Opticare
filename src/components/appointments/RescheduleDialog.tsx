"use client";

import { CalendarClock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  type PatientVisit,
  useRescheduleAppointment,
  useRescheduleTimes,
} from "@/hooks/use-appointment";
import { bookingDays, formatDay } from "@/lib/schedule";
import SlotPicker from "./SlotPicker";

const errors = {
  changed:
    "This appointment has changed or is too close to reschedule online. Check your dashboard or call your provider.",
  inactive: "This provider isn’t taking online bookings. Please contact the practice.",
  invalid: "The booking dates have changed. Please select another day.",
  unavailable: "That time was taken. Your original visit is still booked. Choose another time.",
};

export default function RescheduleDialog({ visit }: { visit: PatientVisit }) {
  const [open, setOpen] = useState(false);
  const change = useRescheduleAppointment();

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (change.isPending) return;
        change.reset();
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <CalendarClock />
          Reschedule
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={!change.isPending}
        className="max-h-[92dvh] grid-cols-1 gap-5 overflow-y-auto rounded-3xl bg-white p-5 sm:max-w-[550px] sm:p-7"
      >
        {open && <MoveForm initial={visit} change={change} close={() => setOpen(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function MoveForm({
  initial,
  change,
  close,
}: {
  initial: PatientVisit;
  change: ReturnType<typeof useRescheduleAppointment>;
  close: () => void;
}) {
  // Keep the time the patient saw when opening the dialog, even on a background refetch.
  const [visit] = useState(initial);
  const [date, setDate] = useState(() =>
    bookingDays().includes(visit.date) ? visit.date : bookingDays()[0],
  );
  const [time, setTime] = useState("");
  const { id, version } = visit;
  const availability = useRescheduleTimes(id, version, date);
  const slots = availability.data?.slots;
  const issue = availability.data?.error ?? change.data?.error;
  const selected = Boolean(time && slots?.includes(time));
  const pending = change.isPending;

  function confirm() {
    if (!selected || pending || issue || availability.isFetching || availability.isError) return;
    change.mutate(
      { id, version, date, time },
      {
        onSuccess: (result) => {
          if (result.error) {
            setTime("");
            return;
          }
          close();
          toast.success("Appointment rescheduled", {
            description: `${formatDay(date, true)} at ${time}. ${result.emailSent ? "Check your email for confirmation." : "Your new time is saved, but email confirmation was unavailable."} Update any calendar reminders.`,
          });
        },
      },
    );
  }

  return (
    <>
      <DialogHeader className="pr-5 text-left">
        <DialogTitle className="text-2xl tracking-tight">Reschedule visit</DialogTitle>
        <DialogDescription>
          {visit.doctorName} · {visit.reason} · {visit.duration} min
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-2 rounded-2xl bg-accent px-4 py-3 text-sm">
        <p className="flex flex-wrap justify-between gap-1">
          <span className="text-muted-foreground">Current time</span>
          <strong>
            {formatDay(visit.date, true)} · {visit.time}
          </strong>
        </p>
        <p className="flex flex-wrap justify-between gap-1" aria-live="polite">
          <span className="text-muted-foreground">New time</span>
          <strong className="text-primary">
            {selected ? `${formatDay(date, true)} · ${time}` : "Choose a time"}
          </strong>
        </p>
      </div>
      <fieldset disabled={pending} className="min-w-0 disabled:opacity-60">
        <legend className="sr-only">Choose a new day and time</legend>
        <SlotPicker
          date={date}
          time={time}
          onDate={(value) => {
            change.reset();
            setDate(value);
            setTime("");
          }}
          onTime={(value) => {
            change.reset();
            setTime(value);
          }}
          slots={slots}
          unavailable={Boolean(availability.data?.error)}
          checking={availability.isFetching}
          failed={availability.isError}
          retry={availability.refetch}
        />
        {issue ? (
          <p role="alert" className="text-sm text-destructive">
            {errors[issue]}
          </p>
        ) : change.isError ? (
          <p role="alert" className="text-sm text-destructive">
            Couldn’t verify the change. Check the current time on your dashboard before trying
            again.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Your current time stays booked until you confirm a new one.
          </p>
        )}
      </fieldset>
      <div className="flex flex-col-reverse gap-2 sm:flex-row">
        <Button variant="outline" className="h-11" disabled={pending} onClick={close}>
          Keep current time
        </Button>
        <Button
          className="h-11 grow"
          disabled={
            pending ||
            !selected ||
            Boolean(issue) ||
            availability.isFetching ||
            availability.isError
          }
          onClick={confirm}
        >
          {pending ? "Saving…" : "Confirm new time"}
        </Button>
      </div>
    </>
  );
}
