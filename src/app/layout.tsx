import { ClerkProvider } from "@clerk/nextjs";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import { Toaster } from "sonner";
import TanStackProvider from "@/components/providers/TanStackProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Opticare AI · Eye care made simple",
  description:
    "Find an eye doctor, book an appointment and prepare for your visit with the Opticare AI voice assistant.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider appearance={{ variables: { colorPrimary: "#6736e8" } }}>
      <html lang="en" className={GeistSans.variable}>
        <body className="antialiased">
          <TanStackProvider>
            {children}
            <Toaster richColors />
          </TanStackProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
