import { Resend } from "resend";
import AppointmentConfirmationEmail from "@/components/emails/AppointmentConfirmationEmail";
import { CLINIC_TIME_LABEL, formatDay } from "./schedule";

export async function sendConfirmation(
  email: string | null,
  appointment: { id: string; doctorName: string; date: string; time: string },
  service: { name: string; duration: number; price?: string },
  rescheduledAt?: number,
) {
  if (!email || !process.env.RESEND_API_KEY) return false;
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { data, error } = await resend.emails.send(
      {
        from: process.env.RESEND_FROM || "Opticare <onboarding@resend.dev>",
        to: email,
        subject: rescheduledAt
          ? "Appointment rescheduled · Opticare"
          : "Appointment confirmation · Opticare",
        react: AppointmentConfirmationEmail({
          rescheduled: Boolean(rescheduledAt),
          doctorName: appointment.doctorName,
          appointmentDate: formatDay(appointment.date),
          appointmentTime: `${appointment.time} (${CLINIC_TIME_LABEL})`,
          appointmentType: service.name,
          duration: `${service.duration} min`,
          price: service.price,
        }),
      },
      {
        idempotencyKey: `appointment/${appointment.id}${rescheduledAt ? `/move/${rescheduledAt}` : ""}`,
      },
    );
    return Boolean(data?.id && !error);
  } catch {
    // A delivery problem must never turn a committed visit into a failed booking.
    return false;
  }
}
