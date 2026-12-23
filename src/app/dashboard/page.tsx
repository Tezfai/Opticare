import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import VisitQuestions from "@/components/appointments/VisitQuestions";
import ActivityOverview from "@/components/dashboard/ActivityOverview";
import MainActions from "@/components/dashboard/MainActions";
import Navbar from "@/components/Navbar";
import VisionLab from "@/components/VisionLab";
import { isAdmin } from "@/lib/admin";

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/");
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {user.firstName ? `Hello, ${user.firstName}` : "Your dashboard"}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <VisitQuestions />
            <VisionLab launcher />
            {(await isAdmin()) && (
              <Link className="font-medium text-primary hover:underline" href="/admin">
                Practice dashboard →
              </Link>
            )}
          </div>
        </div>
        <MainActions />
        <ActivityOverview
          memberSince={new Date(user.createdAt).toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
            timeZone: "UTC",
          })}
        />
      </main>
    </>
  );
}
