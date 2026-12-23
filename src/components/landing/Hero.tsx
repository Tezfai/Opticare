import { CalendarDays, CircleCheck, Mic, Sparkles } from "lucide-react";
import VisionLab from "@/components/VisionLab";

export default function Hero() {
  return (
    <section className="hero">
      <div className="site-width hero-layout">
        <div className="hero-copy">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#ddd1ff] bg-[#f2edff] px-3.5 py-1.5 text-sm font-semibold text-primary">
            <Sparkles size={16} aria-hidden /> AI-powered eye care
          </div>
          <h1>
            Your vision,
            <br />
            <span>in focus.</span>
          </h1>
          <p>
            Find an eye doctor, book your visit, and talk through questions with Opti, your AI voice
            assistant.
          </p>
          <div className="hero-actions">
            <a href="#plan" className="home-button primary">
              <CalendarDays size={20} />
              Plan a visit
            </a>
            <a href="#assistant" className="home-button">
              <Mic size={20} className="text-primary" />
              Meet Opti
            </a>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] font-medium text-muted-foreground md:justify-start sm:text-sm">
            {["Free to book", "No credit card required"].map((item) => (
              <span key={item} className="flex items-center gap-1.5">
                <CircleCheck size={16} className="text-primary" />
                {item}
              </span>
            ))}
          </div>
        </div>
        <VisionLab />
      </div>
    </section>
  );
}
