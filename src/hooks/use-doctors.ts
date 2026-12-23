"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createDoctor,
  getAvailableDoctors,
  getDoctors,
  updateDoctor,
} from "../lib/actions/doctors";

export function useGetDoctors() {
  return useQuery({ queryKey: ["getDoctors"], queryFn: () => getDoctors() });
}

function useDoctorMutation<T>(mutationFn: (input: T) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => mutationFn(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["getDoctors"] });
      queryClient.invalidateQueries({ queryKey: ["getAvailableDoctors"] });
    },
    onError: () =>
      toast.error("Couldn’t save this provider. Check the details and use a unique email address."),
  });
}

export function useCreateDoctor() {
  return useDoctorMutation(createDoctor);
}

export function useUpdateDoctor() {
  return useDoctorMutation(updateDoctor);
}

export function useAvailableDoctors(plan?: Parameters<typeof getAvailableDoctors>[0]) {
  return useQuery({
    queryKey: ["getAvailableDoctors", plan],
    queryFn: () => getAvailableDoctors(plan),
    staleTime: 0,
  });
}
