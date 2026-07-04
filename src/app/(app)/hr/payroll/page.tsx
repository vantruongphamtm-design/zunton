import Link from "next/link";
import { listPayrolls } from "@/modules/hr/service";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function PayrollPage() {
  const payrolls = await listPayrolls();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Payroll</h1>
        <Button render={<Link href="/hr/payroll/new" />} nativeButton={false}>
          New payroll
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Employee</TableHead>
            <TableHead>Period</TableHead>
            <TableHead>Net pay</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payrolls.map((p) => (
            <TableRow key={p.id}>
              <TableCell>{p.employee.fullName}</TableCell>
              <TableCell>
                {p.periodStart.toLocaleDateString()} – {p.periodEnd.toLocaleDateString()}
              </TableCell>
              <TableCell>{p.netPay.toString()}</TableCell>
              <TableCell>{p.status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
