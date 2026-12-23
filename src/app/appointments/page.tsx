"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AppointmentConfirmationModal } from "@/components/appointments/AppointmentConfirmationModal";
import BookingConfirmationStep from "@/components/appointments/BookingConfirmationStep";
import type { Provider } from "@/components/appointments/DoctorInfo";
import DoctorSelectionStep from "@/components/appointments/DoctorSelectionStep";
import ProgressSteps from "@/components/appointments/ProgressSteps";
import TimeSelectionStep from "@/components/appointments/TimeSelectionStep";
import Navbar from "@/components/Navbar";
import { useBookAppointment } from "@/hooks/use-appointment";
import { APPOINTMENT_TYPES } from "@/lib/schedule";
import { type Preference, takePlan } from "@/lib/visit-plan";

export default function AppointmentsPage() {
  const [doctor, setDoctor] = useState<Provider | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [typeId, setType] = useState("");
  const [step, setStep] = useState(1);
  const heading = useRef<HTMLHeadingElement>(null);
  const booking = useBookAppointment();

  const [preference, setPreference] = useState<Preference>("Any time");
  const service = APPOINTMENT_TYPES.find((type) => type.id === typeId);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("from") !== "planner") return;
    const plan = takePlan();
    url.searchParams.delete("from");
    window.history.replaceState(null, "", url.href);
    if (!plan) {
      toast.info("Your visit plan expired. Choose a doctor to start a new booking.");
      return;
    }
    setType(plan.typeId);
    setDate(plan.date);
    setPreference(plan.preference);
  }, []);

  function clearPlan() {
    setDate("");
    setTime("");
    setType("");
    setPreference("Any time");
  }

  function goTo(next: number) {
    setStep(next);
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function confirm() {
    if (!doctor || !date || !time || !typeId || booking.isPending) return;
    booking.mutate(
      { doctorId: doctor.id, date, time, typeId },
      {
        onSuccess: (result) => {
          if (result.error) {
            toast.error("That time is no longer available. Please select another slot.");
            if (result.error === "invalid") setDate("");
            setTime("");
            goTo(2);
            return;
          }
          setDoctor(null);
          clearPlan();
          goTo(1);
        },
        onError: () =>
          toast.error("Couldn’t confirm the booking. Check your dashboard before trying again."),
      },
    );
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1
            ref={heading}
            tabIndex={-1}
            className="text-3xl font-semibold tracking-tight outline-none sm:text-4xl"
          >
            Book an appointment
          </h1>
          <Link
            href="/dashboard#visits"
            className="flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft size={16} />
            My appointments
          </Link>
        </div>
        <ProgressSteps currentStep={step} />
        {step === 1 && (
          <DoctorSelectionStep
            plan={date && service ? { date, typeId, preference } : null}
            onPlan={(plan) => {
              if (!plan) return clearPlan();
              setType(plan.typeId);
              setDate(plan.date);
              setPreference(plan.preference);
              setTime("");
            }}
            onSelect={(provider) => {
              setDoctor(provider);
              setTime("");
              goTo(2);
            }}
          />
        )}
        {step === 2 && doctor && (
          <TimeSelectionStep
            doctor={doctor}
            date={date}
            time={time}
            typeId={typeId}
            preference={preference}
            onDate={(day) => {
              setDate(day);
              setTime("");
            }}
            onTime={setTime}
            onType={(type) => {
              setType(type);
              setTime("");
            }}
            onBack={() => goTo(1)}
            onContinue={() => goTo(3)}
          />
        )}
        {step === 3 && doctor && (
          <BookingConfirmationStep
            doctor={doctor}
            date={date}
            time={time}
            typeId={typeId}
            isBooking={booking.isPending}
            onBack={() => goTo(2)}
            onConfirm={confirm}
          />
        )}
      </main>
      {booking.data?.appointment && (
        <AppointmentConfirmationModal
          visit={booking.data.appointment}
          emailSent={booking.data.emailSent}
          onClose={booking.reset}
        />
      )}
    </>
  );
}
