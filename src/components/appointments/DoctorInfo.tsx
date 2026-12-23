import Image from "next/image";
import type { getAvailableDoctors } from "@/lib/actions/doctors";
import { doctorAvatar } from "@/lib/utils";

export type Provider = Awaited<ReturnType<typeof getAvailableDoctors>>[number];

export default function DoctorInfo({ doctor }: { doctor: Provider }) {
  return (
    <span className="flex items-center gap-4">
      <Image
        src={doctorAvatar(doctor.gender)}
        alt=""
        width={56}
        height={56}
        className="size-14 rounded-full"
      />
      <span>
        <span className="block text-lg font-semibold">{doctor.name}</span>
        <span className="block text-sm text-muted-foreground">{doctor.specialty}</span>
      </span>
    </span>
  );
}
