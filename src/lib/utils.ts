import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function doctorAvatar(gender: "MALE" | "FEMALE") {
  return gender === "FEMALE" ? "/doctor-female-default.svg" : "/doctor-male-default.svg";
}

export function formatPhoneNumber(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length < 4) return digits;
  const prefix = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}`;
  return digits.length < 7 ? prefix : `${prefix}-${digits.slice(6, 10)}`;
}
