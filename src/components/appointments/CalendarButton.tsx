"use client";
import { CalendarPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { PatientVisit } from "@/hooks/use-appointment";
import { appointmentCalendar } from "@/lib/calendar";
import { downloadFile } from "@/lib/download";

export default function CalendarButton({ visit }: { visit: PatientVisit }) {
  function download() {
    try {
      downloadFile("opticare-visit.ics", appointmentCalendar(visit), "text/calendar;charset=utf-8");
    } catch {
      toast.error("Couldn’t create the calendar event. Check the visit time on your dashboard.");
    }
  }
  return (
    <Button variant="outline" onClick={download} title="Download calendar event (.ics)">
      <CalendarPlus />
      Add to calendar
    </Button>
  );
}
