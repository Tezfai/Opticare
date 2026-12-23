"use client";

import AdminStats from "@/components/admin/AdminStats";
import DoctorsManagement from "@/components/admin/DoctorsManagement";
import RecentAppointments from "@/components/admin/RecentAppointments";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { useGetAppointments } from "@/hooks/use-appointment";
import { useGetDoctors } from "@/hooks/use-doctors";

export default function AdminDashboardClient() {
  const doctors = useGetDoctors();
  const visits = useGetAppointments();

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="mb-8 text-3xl font-semibold tracking-tight sm:text-4xl">
          Practice dashboard
        </h1>
        {doctors.isError || visits.isError ? (
          <div role="alert">
            Couldn’t load the practice dashboard.
            <Button
              variant="link"
              onClick={() => {
                doctors.refetch();
                visits.refetch();
              }}
            >
              Try again
            </Button>
          </div>
        ) : !doctors.data || !visits.data ? (
          <p>Loading practice details…</p>
        ) : (
          <>
            <AdminStats
              totalDoctors={doctors.data.length}
              activeDoctors={doctors.data.filter((doctor) => doctor.isActive).length}
              totalAppointments={visits.data.length}
              completedAppointments={
                visits.data.filter((visit) => visit.status === "COMPLETED").length
              }
            />
            <DoctorsManagement />
            <RecentAppointments />
          </>
        )}
      </main>
    </>
  );
}
