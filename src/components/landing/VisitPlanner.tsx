"use client";

import { useClerk } from "@clerk/nextjs";
import { ArrowRight, CalendarDays, Clock3, MapPin } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DayPicker, PreferencePicker, ServicePicker } from "@/components/appointments/VisitOptions";
import { APPOINTMENT_TYPES, bookingDays, CLINIC_TIME_LABEL, formatDay } from "@/lib/schedule";
import { type Preference, rememberPlan } from "@/lib/visit-plan";

export default function VisitPlanner() {
  const clerk = useClerk();
  const [typeId, setType] = useState(APPOINTMENT_TYPES[0].id);
  const [date, setDate] = useState(() => bookingDays()[0]);
  const [preference, setPreference] = useState<Preference>("Any time");
  const service = APPOINTMENT_TYPES.find((type) => type.id === typeId) ?? APPOINTMENT_TYPES[0];

  function continueToBooking() {
    if (!bookingDays().includes(date)) {
      setDate(bookingDays()[0]);
      toast.info("The booking window has changed. Check your preferred day.");
      return;
    }
    const saved = rememberPlan({ typeId, date, preference });
    const destination = saved ? "/appointments?from=planner" : "/appointments";
    if (!saved)
      toast.info("Browser storage is unavailable. Choose your preferences again after signing in.");
    clerk.openSignIn({ forceRedirectUrl: destination, signUpForceRedirectUrl: destination });
  }

  return (
    <section className="site-width py-14 md:py-20" id="plan">
      <h2 className="home-title">Plan your visit</h2>
      <p className="mb-8 mt-3 text-muted-foreground md:text-lg">
        Compare visit fees and choose a preferred time. Sign in to see live availability.
      </p>
      <div className="grid items-start gap-7 lg:grid-cols-[1.7fr_1fr] lg:gap-14">
        <div>
          <h3 className="mb-4 text-lg font-semibold tracking-tight">Visit type</h3>
          <ServicePicker typeId={typeId} onType={setType} wide />
          <h3 className="mb-4 mt-7 text-lg font-semibold tracking-tight">Preferred day</h3>
          <DayPicker date={date} onDate={setDate} />
          <h3 className="mb-4 mt-7 text-lg font-semibold tracking-tight">Time of day</h3>
          <PreferencePicker preference={preference} onChange={setPreference} />
        </div>
        <div className="rounded-[28px] border border-[#e6defa] bg-gradient-to-br from-[#f8f6ff] to-[#f0eaff] p-6 sm:p-8">
          <p className="mb-3 text-sm font-semibold text-primary">Your visit plan</p>
          <div aria-live="polite">
            <h3 className="text-2xl font-semibold tracking-tight">{service.name}</h3>
            <div className="my-6 space-y-4 text-[15px] text-[#514869]">
              <p className="flex items-center gap-3">
                <CalendarDays size={18} /> {formatDay(date, true)} · {preference}
              </p>
              <p className="flex items-center gap-3">
                <Clock3 size={18} /> {service.duration} minutes · {CLINIC_TIME_LABEL}
              </p>
              <p className="flex items-center gap-3">
                <MapPin size={18} /> Opticare Center
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-[#ddd4f5] py-5 font-medium">
              Visit fee{" "}
              <span className="text-3xl font-semibold tracking-tight">{service.price}</span>
            </div>
          </div>
          <button type="button" className="home-button primary w-full" onClick={continueToBooking}>
            Sign in to find a doctor <ArrowRight size={18} />
          </button>
          <p className="mt-4 text-center text-sm leading-relaxed text-muted-foreground">
            You’ll choose a provider and confirm an available time before anything is booked.
          </p>
        </div>
      </div>
    </section>
  );
}
