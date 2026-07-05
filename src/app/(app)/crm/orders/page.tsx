import Link from "next/link";
import { listSalesOrdersPage } from "@/modules/crm/service";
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

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = parsePage(pageParam);
  const { items: orders, totalPages } = await listSalesOrdersPage(page);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Sales orders</h1>
        <Button render={<Link href="/crm/orders/new" />} nativeButton={false}>
          New order
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Code</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((o) => (
            <TableRow key={o.id}>
              <TableCell>
                <Link href={`/crm/orders/${o.id}`} className="underline">
                  {o.code}
                </Link>
              </TableCell>
              <TableCell>{o.customer.name}</TableCell>
              <TableCell><StatusBadge status={o.status} /></TableCell>
              <TableCell>{o.totalAmount.toString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Pagination page={page} totalPages={totalPages} basePath="/crm/orders" />
    </div>
  );
}
