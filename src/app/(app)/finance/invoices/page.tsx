import Link from "next/link";
import { listInvoices } from "@/modules/finance/service";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function InvoicesPage() {
  const invoices = await listInvoices();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Invoices</h1>
        <Button render={<Link href="/finance/invoices/new" />} nativeButton={false}>
          New invoice
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Code</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((inv) => (
            <TableRow key={inv.id}>
              <TableCell>
                <Link href={`/finance/invoices/${inv.id}`} className="underline">
                  {inv.code}
                </Link>
              </TableCell>
              <TableCell>{inv.type}</TableCell>
              <TableCell>{inv.customer?.name ?? "—"}</TableCell>
              <TableCell>{inv.status}</TableCell>
              <TableCell>{inv.totalAmount.toString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
