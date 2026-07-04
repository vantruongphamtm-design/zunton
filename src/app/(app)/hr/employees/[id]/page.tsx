import Link from "next/link";
import { notFound } from "next/navigation";
import { getEmployee, listAttendance, listPayrolls } from "@/modules/hr/service";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function EmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const employee = await getEmployee(id);
  if (!employee) notFound();

  const [attendance, payrolls] = await Promise.all([listAttendance(), listPayrolls()]);
  const employeeAttendance = attendance.filter((a) => a.employeeId === id);
  const employeePayrolls = payrolls.filter((p) => p.employeeId === id);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{employee.fullName}</h1>
          <p className="text-sm text-muted-foreground">
            {employee.employeeCode} · {employee.position ?? "—"} · {employee.status}
          </p>
        </div>
        <Button render={<Link href={`/hr/employees/${employee.id}/edit`} />} nativeButton={false}>
          Edit
        </Button>
      </div>

      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 text-sm">
          <p>Email: {employee.email ?? "—"}</p>
          <p>Phone: {employee.phone ?? "—"}</p>
          <p>Department: {employee.department ?? "—"}</p>
          <p>Base salary: {employee.baseSalary.toString()}</p>
          <p>Hire date: {employee.hireDate.toLocaleDateString()}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent attendance</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 text-sm">
          {employeeAttendance.length === 0 && (
            <p className="text-muted-foreground">No records yet.</p>
          )}
          {employeeAttendance.slice(0, 10).map((a) => (
            <p key={a.id}>
              {a.date.toLocaleDateString()} — {a.status}
            </p>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payroll history</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 text-sm">
          {employeePayrolls.length === 0 && (
            <p className="text-muted-foreground">No records yet.</p>
          )}
          {employeePayrolls.map((p) => (
            <p key={p.id}>
              {p.periodStart.toLocaleDateString()} – {p.periodEnd.toLocaleDateString()}:{" "}
              {p.netPay.toString()} ({p.status})
            </p>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
