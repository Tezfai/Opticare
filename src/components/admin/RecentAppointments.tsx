import { Calendar } from "lucide-react";
import { useState } from "react";
import { useGetAppointments, useUpdateAppointmentStatus } from "@/hooks/use-appointment";
import { CLINIC_TIME_LABEL, formatDay } from "@/lib/schedule";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";

export default function RecentAppointments() {
  const { data: visits = [] } = useGetAppointments();
  const update = useUpdateAppointmentStatus();
  const [search, setSearch] = useState("");
  const matches = visits.filter((visit) =>
    [visit.patientName, visit.patientEmail, visit.doctorName, visit.status].some((value) =>
      value.toLowerCase().includes(search.trim().toLowerCase()),
    ),
  );

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle className="flex items-center gap-2">
          <Calendar size={20} className="text-primary" />
          Appointments
        </CardTitle>
        <Input
          type="search"
          className="h-10 sm:max-w-80"
          placeholder="Search patient, doctor or status"
          aria-label="Search appointments"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </CardHeader>
      <CardContent>
        {matches.length === 0 ? (
          <p className="text-muted-foreground">
            {visits.length ? "No matching appointments." : "No appointments yet."}
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Doctor</TableHead>
                <TableHead>Date &amp; time · {CLINIC_TIME_LABEL}</TableHead>
                <TableHead>Visit</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {matches.map((visit) => (
                <TableRow key={visit.id}>
                  <TableCell>
                    <div className="font-medium">{visit.patientName}</div>
                    <div className="text-muted-foreground">{visit.patientEmail}</div>
                  </TableCell>
                  <TableCell>{visit.doctorName}</TableCell>
                  <TableCell>
                    {formatDay(visit.date)}
                    <div className="text-muted-foreground">
                      {visit.time} · {visit.duration} min
                    </div>
                  </TableCell>
                  <TableCell>{visit.reason}</TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={
                        visit.status === "CONFIRMED"
                          ? "bg-blue-50 text-blue-800"
                          : visit.status === "COMPLETED"
                            ? "bg-green-50 text-green-800"
                            : ""
                      }
                    >
                      {visit.status.toLowerCase()}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {visit.status !== "CANCELLED" && (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={update.isPending}
                        onClick={() =>
                          update.mutate({
                            id: visit.id,
                            status: visit.status === "CONFIRMED" ? "COMPLETED" : "CONFIRMED",
                          })
                        }
                      >
                        {visit.status === "CONFIRMED" ? "Mark complete" : "Undo completion"}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
