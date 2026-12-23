import { Plus } from "lucide-react";
import { CLINIC_TIME_LABEL } from "@/lib/schedule";

const questions = [
  [
    "Do I need a subscription to book?",
    "No. Create a free account to see available providers and appointment times. Each visit has its own fee, which you’ll see before you book.",
  ],
  [
    "How do voice calls work?",
    "With AI Basic or AI Pro, open Voice, select Start call and allow microphone access. You can read the transcript during the conversation. The preview on this page is a sample recording.",
  ],
  [
    "Which time zone are appointments in?",
    `All appointments use the clinic’s time zone (${CLINIC_TIME_LABEL}), even if you’re traveling.`,
  ],
  [
    "Can I change my appointment?",
    "You can reschedule with the same provider or cancel from your dashboard at least 24 hours before the visit. Your original time stays booked until you confirm a new one. For changes closer to the appointment, contact your provider.",
  ],
  [
    "Where can I find my confirmation?",
    "Your dashboard shows upcoming appointments as soon as they’re booked. Check there even if the email confirmation hasn’t arrived.",
  ],
];

export default function FAQ() {
  return (
    <section className="site-width border-t py-16 md:py-20" id="faq">
      <div className="mx-auto max-w-3xl">
        <h2 className="home-title mb-8 text-center">Frequently asked questions</h2>
        {questions.map(([question, answer]) => (
          <details key={question} className="group border-b">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-medium [&::-webkit-details-marker]:hidden">
              {question}
              <Plus size={20} className="shrink-0 text-primary group-open:rotate-45" />
            </summary>
            <p className="pb-6 pr-8 leading-relaxed text-muted-foreground">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
