"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  bookAppointment,
  cancelAppointment,
  getAppointments,
  getAvailableTimes,
  getRescheduleTimes,
  getUserAppointments,
  rescheduleAppointment,
  updateAppointmentStatus,
} from "@/lib/actions/appointments";

export type PatientVisit = Awaited<ReturnType<typeof getUserAppointments>>[number];

// Pass only serializable arguments to server actions, never Query's client context.
export function useGetAppointments() {
  return useQuery({ queryKey: ["getAppointments"], queryFn: () => getAppointments() });
}

export function useAvailableTimes(doctorId: string, date: string, typeId: string) {
  return useQuery({
    queryKey: ["availableTimes", doctorId, date, typeId],
    queryFn: () => getAvailableTimes({ doctorId, date, typeId }),
    enabled: Boolean(doctorId && date && typeId),
    staleTime: 0,
  });
}

function useRefreshVisits() {
  const client = useQueryClient();
  return () => {
    for (const key of [
      "getUserAppointments",
      "availableTimes",
      "rescheduleTimes",
      "getAppointments",
      "getDoctors",
      "getAvailableDoctors",
    ]) {
      client.invalidateQueries({ queryKey: [key] });
    }
  };
}

export function useBookAppointment() {
  return useMutation({
    mutationFn: (input: Parameters<typeof bookAppointment>[0]) => bookAppointment(input),
    onSettled: useRefreshVisits(),
  });
}

export function useUserAppointments() {
  return useQuery({
    queryKey: ["getUserAppointments"],
    queryFn: () => getUserAppointments(),
    staleTime: 0,
  });
}

export function useRescheduleTimes(id: string, version: number, date: string) {
  return useQuery({
    queryKey: ["rescheduleTimes", id, version, date],
    queryFn: () => getRescheduleTimes({ id, version, date }),
    enabled: Boolean(date),
    staleTime: 0,
  });
}

export function useRescheduleAppointment() {
  return useMutation({
    mutationFn: (input: Parameters<typeof rescheduleAppointment>[0]) =>
      rescheduleAppointment(input),
    onSettled: useRefreshVisits(),
  });
}

export function useCancelAppointment() {
  return useMutation({
    mutationFn: (input: Parameters<typeof cancelAppointment>[0]) => cancelAppointment(input),
    onSettled: useRefreshVisits(),
    onSuccess: (cancelled) =>
      cancelled
        ? toast.success("Appointment cancelled.")
        : toast.error("This visit can’t be cancelled online. Contact your provider."),
    onError: () => toast.error("Couldn’t confirm cancellation. Refresh to check your appointment."),
  });
}

export function useUpdateAppointmentStatus() {
  return useMutation({
    mutationFn: (input: Parameters<typeof updateAppointmentStatus>[0]) =>
      updateAppointmentStatus(input),
    onSettled: useRefreshVisits(),
    onError: () => toast.error("Unable to update this appointment. Check its current status."),
  });
}
