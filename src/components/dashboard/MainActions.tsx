import { ArrowRight, CalendarDays, Mic } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function MainActions() {
  return (
    <div className="mb-10 grid gap-5 md:grid-cols-2">
      <Link
        href="/appointments"
        className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#754af1] to-[#5223ca] p-6 text-white sm:p-8"
      >
        <CalendarDays size={30} />
        <h2 className="mb-2 mt-5 text-2xl font-semibold tracking-tight">Book an appointment</h2>
        <p className="text-sm text-white/90">Find a provider and choose an available time.</p>
        <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-primary">
          Find a doctor
          <ArrowRight size={16} />
        </span>
      </Link>
      <Link
        href="/voice"
        className="relative overflow-hidden rounded-3xl border border-primary/10 bg-[#eee8ff] p-6 sm:p-8"
      >
        <Mic size={30} className="text-primary" />
        <h2 className="mb-2 mt-5 text-2xl font-semibold tracking-tight">Ask Opti</h2>
        <p className="max-w-[65%] text-sm text-muted-foreground">
          Prepare for your visit with the AI voice assistant.
        </p>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">
          Explore voice
          <ArrowRight size={16} />
        </span>
        <Image
          src="/hero.png"
          alt=""
          width={200}
          height={300}
          className="absolute -bottom-6 right-0 w-[34%] max-w-44"
        />
      </Link>
    </div>
  );
}
