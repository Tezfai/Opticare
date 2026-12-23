import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { PatientVisit } from "@/hooks/use-appointment";
import { CLINIC_TIME_LABEL, formatDay } from "@/lib/schedule";
import CalendarButton from "./CalendarButton";

interface Props {
  visit: PatientVisit;
  emailSent: boolean;
  onClose: () => void;
}

export function AppointmentConfirmationModal({ visit, emailSent, onClose }: Props) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-h-[90dvh] overflow-auto bg-white sm:max-w-md"
      >
        <DialogHeader>
          <CircleCheck className="mx-auto mb-4 size-14 text-emerald-600" />
          <DialogTitle className="text-center text-2xl">Appointment confirmed</DialogTitle>
          <DialogDescription className="text-center">
            {emailSent
              ? "We sent a confirmation to your email."
              : "We couldn’t send an email. Your booking is saved on your dashboard."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 rounded-2xl bg-muted p-5 text-center text-sm">
          <p className="font-semibold">{visit.doctorName}</p>
          <p>
            {visit.reason} · {visit.duration} min
          </p>
          <p>
            {formatDay(visit.date)}
            <br />
            {visit.time} · {CLINIC_TIME_LABEL}
          </p>
        </div>
        <Button asChild className="h-11">
          <Link href="/dashboard#visits">View my appointments</Link>
        </Button>
        <CalendarButton visit={visit} />
        <Button variant="ghost" onClick={onClose}>
          Close
        </Button>
      </DialogContent>
    </Dialog>
  );
}
