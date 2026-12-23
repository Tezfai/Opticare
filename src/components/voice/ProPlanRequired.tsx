import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "../ui/button";

export default function ProPlanRequired() {
  return (
    <div className="mx-auto grid max-w-3xl items-center gap-4 rounded-3xl border bg-white p-6 shadow-sm sm:grid-cols-[1fr_1.5fr] sm:p-10">
      <Image
        src="/cta.png"
        width={240}
        height={245}
        alt=""
        className="mx-auto h-40 w-auto sm:h-60"
      />
      <div>
        <h2 className="mb-3 text-2xl font-semibold tracking-tight">Talk to Opti</h2>
        <p className="mb-5 text-muted-foreground">
          Voice calls and live transcripts are included with AI Basic and AI Pro. You can book an
          appointment on any plan.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button asChild className="h-11">
            <Link href="/pro">
              Compare plans <ArrowRight />
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-11">
            <Link href="/appointments">Book a visit</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
