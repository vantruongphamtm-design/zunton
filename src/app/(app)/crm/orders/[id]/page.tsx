import { notFound } from "next/navigation";
import { getSalesOrder } from "@/modules/crm/service";
import { CancelOrderButton } from "@/modules/crm/components/cancel-order-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function SalesOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getSalesOrder(id);
  if (!order) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{order.code}</h1>
          <p className="text-sm text-muted-foreground">
            {order.customer.name} · {order.status}
          </p>
        </div>
        {order.status !== "CANCELLED" && order.status !== "FULFILLED" && (
          <CancelOrderButton orderId={order.id} />
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Line items</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Unit price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {order.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.product.name}</TableCell>
                  <TableCell>{item.quantity.toString()}</TableCell>
                  <TableCell>{item.unitPrice.toString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="mt-4 text-right font-medium">
            Total: {order.totalAmount.toString()}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
