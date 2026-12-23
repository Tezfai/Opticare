import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import FAQ from "@/components/landing/FAQ";
import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";
import Hero from "@/components/landing/Hero";
import PricingSection from "@/components/landing/PricingSection";
import VisitPlanner from "@/components/landing/VisitPlanner";
import WhatToAsk from "@/components/landing/WhatToAsk";
import "./landing.css";

export default async function Home() {
  if ((await auth()).userId) redirect("/dashboard");
  return (
    <div className="bg-white">
      <Header />
      <main>
        <Hero />
        <VisitPlanner />
        <WhatToAsk />
        <PricingSection />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
}
