import { SignUpButton } from "@clerk/nextjs";
import { AudioLines, Mic } from "lucide-react";
import Image from "next/image";
import VisitQuestions from "@/components/appointments/VisitQuestions";
import VoiceSample from "./VoiceSample";

export default function WhatToAsk() {
  return (
    <section id="assistant" className="overflow-hidden bg-[#f6f3ff]">
      <div className="site-width grid items-center gap-6 py-14 md:grid-cols-2 md:py-20">
        <div className="hero-stage mx-auto max-w-[460px]">
          <div aria-hidden="true" className="orbit">
            <span className="orbit-dot" />
            <span className="orbit-dot" />
          </div>
          <span className="shine" aria-hidden="true" />
          <span className="shine small" aria-hidden="true" />
          <span className="shine tiny" aria-hidden="true" />
          <div className="bot-shadow" />
          <Image
            src="/hero.png"
            alt="Opti, the waving Opticare robot"
            width={1024}
            height={1536}
            sizes="(max-width: 767px) 60vw, 320px"
            className="hero-bot"
          />
          <VoiceSample />
        </div>
        <div className="max-w-lg">
          <p className="mb-4 flex items-center gap-2 text-sm font-semibold text-primary">
            <AudioLines size={20} />
            AI voice assistant
          </p>
          <h2 className="home-title">Meet Opti</h2>
          <blockquote
            id="sample-transcript"
            className="my-6 text-lg leading-relaxed text-[#49415d]"
          >
            “Hi! I’m Opti, your AI eye care assistant. I can help you put together a list of
            questions for your next eye exam. What would you like to ask your doctor?”
          </blockquote>
          <div className="flex flex-wrap gap-3">
            <SignUpButton mode="modal" forceRedirectUrl="/voice" signInForceRedirectUrl="/voice">
              <button className="home-button primary" type="button">
                <Mic size={19} />
                Talk to Opti
              </button>
            </SignUpButton>
            <VisitQuestions landing />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Question lists are free. Voice calls require AI Basic or AI Pro. Opti provides general
            information and can’t diagnose conditions or handle emergencies.
          </p>
        </div>
      </div>
    </section>
  );
}
