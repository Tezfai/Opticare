interface AdminStatsProps {
  totalDoctors: number;
  activeDoctors: number;
  totalAppointments: number;
  completedAppointments: number;
}

export default function AdminStats({
  activeDoctors,
  totalDoctors,
  completedAppointments,
  totalAppointments,
}: AdminStatsProps) {
  const stats = [
    ["Total doctors", totalDoctors],
    ["Active doctors", activeDoctors],
    ["Appointments", totalAppointments],
    ["Completed visits", completedAppointments],
  ];
  return (
    <dl className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
      {stats.map(([title, value]) => (
        <div key={title} className="rounded-2xl border bg-white p-4 sm:p-6">
          <dt className="text-sm text-muted-foreground">{title}</dt>
          <dd className="mt-2 text-3xl font-semibold text-primary">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
