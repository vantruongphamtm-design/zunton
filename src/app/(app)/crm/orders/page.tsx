import Link from "next/link";
import { listSalesOrders } from "@/modules/crm/service";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function OrdersPage() {
  const orders = await listSalesOrders();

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
              <TableCell>{o.status}</TableCell>
              <TableCell>{o.totalAmount.toString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
