import { PricingTable } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";

export default async function ProPage() {
  if (!(await auth()).userId) redirect("/");
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 md:py-16">
        <div className="mb-10 text-center">
          <h1 className="mb-4 text-4xl font-semibold tracking-tight">Choose your plan</h1>
          <p className="text-muted-foreground">
            Booking is free. Upgrade for AI voice calls. Visit fees are separate.
          </p>
        </div>
        <PricingTable appearance={{ variables: { colorPrimary: "#6836e9" } }} />
      </main>
    </>
  );
}
