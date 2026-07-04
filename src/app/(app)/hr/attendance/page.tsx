import { listAttendance, listEmployees } from "@/modules/hr/service";
import { RecordAttendanceForm } from "@/modules/hr/components/record-attendance-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function AttendancePage() {
  const [attendance, employees] = await Promise.all([
    listAttendance(),
    listEmployees(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Attendance</h1>

      <Card>
        <CardHeader>
          <CardTitle>Record attendance</CardTitle>
        </CardHeader>
        <CardContent>
          <RecordAttendanceForm
            employees={employees.map((e) => ({
              id: e.id,
              fullName: e.fullName,
              employeeCode: e.employeeCode,
            }))}
          />
        </CardContent>
      </Card>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Employee</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Notes</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {attendance.map((a) => (
            <TableRow key={a.id}>
              <TableCell>{a.date.toLocaleDateString()}</TableCell>
              <TableCell>{a.employee.fullName}</TableCell>
              <TableCell>{a.status}</TableCell>
              <TableCell>{a.notes}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
