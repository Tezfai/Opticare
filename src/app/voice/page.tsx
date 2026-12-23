import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import VisitQuestions from "@/components/appointments/VisitQuestions";
import Navbar from "@/components/Navbar";
import ProPlanRequired from "@/components/voice/ProPlanRequired";
import VapiWidget from "@/components/voice/VapiWidget";

export default async function VoicePage() {
  const { has, userId } = await auth();
  if (!userId) redirect("/");
  const subscribed = has({ plan: "ai_basic" }) || has({ plan: "ai_pro" });

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 md:py-16">
        <div className="mb-8 text-center">
          <h1 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            AI voice assistant
          </h1>
          <p className="mx-auto max-w-xl leading-relaxed text-muted-foreground">
            Talk through general eye care questions and prepare for your next visit. The assistant
            can’t diagnose conditions or handle emergencies.
          </p>
        </div>
        {subscribed ? <VapiWidget /> : <ProPlanRequired />}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground">
          Prepare a free question list for your visit <VisitQuestions />
        </div>
      </main>
    </>
  );
}
