import { SignUpButton } from "@clerk/nextjs";
import { ArrowRight, ChevronDown } from "lucide-react";
import { APPOINTMENT_TYPES } from "@/lib/schedule";

const plans = [
  {
    name: "Free",
    price: "$0",
    body: "Browse providers, book visits and manage your appointments.",
    action: "Book appointment",
  },
  {
    name: "AI Basic",
    price: "$9",
    body: "Add voice conversations with Opti for occasional questions between visits.",
    action: "View AI Basic",
  },
  {
    name: "AI Pro",
    price: "$19",
    body: "Talk to Opti more often and follow the live transcript during each call.",
    action: "View AI Pro",
  },
];

export default function PricingSection() {
  return (
    <section className="site-width py-16 md:py-24" id="pricing">
      <h2 className="home-title text-center">Choose your plan</h2>
      <p className="mx-auto mt-4 max-w-xl text-center text-muted-foreground">
        Booking is free. Visit fees are separate and shown before you confirm.
      </p>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {plans.map(({ name, price, body, action }) => {
          const destination = "/pro";
          return (
            <article
              key={name}
              className="flex flex-col rounded-3xl border bg-white p-7 even:border-primary/40 even:bg-[#faf9ff]"
            >
              <h3 className="text-xl font-semibold">{name}</h3>
              <p className="my-5 text-muted-foreground">
                <span className="text-4xl font-semibold tracking-tight text-foreground">
                  {price}
                </span>{" "}
                / month
              </p>
              <p className="mb-7 flex-1 leading-relaxed text-muted-foreground">{body}</p>
              {name === "Free" ? (
                <a className="home-button" href="#plan">
                  Plan a visit <ArrowRight size={17} />
                </a>
              ) : (
                <SignUpButton
                  mode="modal"
                  forceRedirectUrl={destination}
                  signInForceRedirectUrl={destination}
                >
                  <button
                    type="button"
                    className={`home-button ${name === "AI Basic" ? "primary" : ""}`}
                  >
                    {action}
                    <ArrowRight size={17} />
                  </button>
                </SignUpButton>
              )}
            </article>
          );
        })}
      </div>
      <details className="group mt-6 rounded-2xl border px-6">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 py-5 font-semibold [&::-webkit-details-marker]:hidden">
          Compare visit fees and durations
          <ChevronDown className="size-5 text-primary group-open:rotate-180" />
        </summary>
        <dl className="pb-4">
          {APPOINTMENT_TYPES.map((service) => (
            <div
              className="flex items-center justify-between gap-4 border-t py-3 text-sm sm:text-base"
              key={service.id}
            >
              <dt>{service.name}</dt>
              <dd className="flex shrink-0 gap-4 text-muted-foreground">
                {service.duration} min{" "}
                <strong className="w-12 text-right font-semibold text-foreground">
                  {service.price}
                </strong>
              </dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}
