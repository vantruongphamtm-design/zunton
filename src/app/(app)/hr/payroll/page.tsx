import Link from "next/link";
import { listPayrollsPage } from "@/modules/hr/service";
import { PayrollActions } from "@/modules/hr/components/payroll-actions";
import { parsePage } from "@/lib/pagination";
import { Pagination } from "@/components/pagination";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function PayrollPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = parsePage(pageParam);
  const { items: payrolls, totalPages } = await listPayrollsPage(page);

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
            <TableHead></TableHead>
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
              <TableCell><StatusBadge status={p.status} /></TableCell>
              <TableCell>
                <PayrollActions payrollId={p.id} status={p.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Pagination page={page} totalPages={totalPages} basePath="/hr/payroll" />
    </div>
  );
}
