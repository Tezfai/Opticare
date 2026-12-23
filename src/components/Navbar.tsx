"use client";

import { UserButton } from "@clerk/nextjs";
import { CalendarDays, Crown, LayoutDashboard, Mic } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Brand from "./Brand";

const links = [
  { href: "/dashboard", title: "Dashboard", icon: LayoutDashboard },
  { href: "/appointments", title: "Appointments", icon: CalendarDays },
  { href: "/voice", title: "Voice", icon: Mic },
  { href: "/pro", title: "Plans", icon: Crown },
];

export default function Navbar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Patient"
      className="sticky inset-x-0 top-0 z-30 border-b bg-white/95 backdrop-blur"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-y-2 px-4 py-3 sm:px-6 md:h-20">
        <Brand home="/dashboard" />
        <div className="order-3 flex w-full items-center justify-between gap-1 text-[13px] font-medium sm:justify-center sm:text-sm md:order-none md:w-auto">
          {links.map(({ href, title, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="flex items-center gap-2 rounded-full px-2 py-2.5 text-muted-foreground hover:text-primary aria-[current=page]:bg-accent aria-[current=page]:text-primary sm:px-4"
            >
              <Icon size={17} className="hidden sm:block" />
              {title}
            </Link>
          ))}
        </div>
        <div className="grid size-9 place-items-center">
          <UserButton />
        </div>
      </div>
    </nav>
  );
}
