"use client";

import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useState } from "react";
import Brand from "../Brand";

const links = [
  ["Plan a visit", "#plan"],
  ["AI assistant", "#assistant"],
  ["Pricing", "#pricing"],
  ["FAQ", "#faq"],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-[#eeeaf8] bg-white/95 backdrop-blur-lg">
      <nav
        aria-label="Main"
        className="site-width flex h-[72px] items-center justify-between gap-3 md:h-20"
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
      >
        <Brand />
        <div
          id="site-links"
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col border-b bg-white px-[6%] py-3 text-[15px] font-medium text-[#46425b] shadow-lg md:static md:flex md:flex-row md:gap-6 md:border-none md:bg-transparent md:p-0 md:shadow-none lg:gap-10`}
        >
          {links.map(([label, href]) => (
            <a
              className="py-3 transition-colors hover:text-primary"
              key={href}
              href={href}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-4 text-[15px] font-semibold lg:gap-7">
          <SignInButton mode="modal" fallbackRedirectUrl="/dashboard">
            <button type="button" className="py-2 hover:text-primary">
              Sign in
            </button>
          </SignInButton>
          <SignUpButton mode="modal" fallbackRedirectUrl="/dashboard">
            <button
              type="button"
              className="hidden items-center gap-2 rounded-full bg-primary px-5 py-3 text-white transition-colors hover:bg-[#5224c9] sm:flex"
            >
              Get started <ArrowUpRight size={17} />
            </button>
          </SignUpButton>
          <button
            type="button"
            aria-label="Toggle navigation"
            aria-controls="site-links"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="p-2 md:hidden"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </nav>
    </header>
  );
}
