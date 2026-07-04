import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, listStockMovements } from "@/modules/inventory/service";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  const movements = (await listStockMovements()).filter(
    (m) => m.productId === id,
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{product.name}</h1>
          <p className="text-sm text-muted-foreground">
            SKU: {product.sku} · {product.isActive ? "Active" : "Inactive"}
          </p>
        </div>
        <Button render={<Link href={`/inventory/products/${product.id}/edit`} />} nativeButton={false}>
          Edit
        </Button>
      </div>

      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 text-sm">
          <p>Supplier: {product.supplier?.name ?? "—"}</p>
          <p>Unit price: {product.unitPrice.toString()}</p>
          <p>Unit cost: {product.unitCost.toString()}</p>
          <p>On hand: {product.quantityOnHand.toString()}</p>
          <p>Reorder level: {product.reorderLevel.toString()}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Stock movements</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Reason</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {movements.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>{m.createdAt.toLocaleDateString()}</TableCell>
                  <TableCell>{m.type}</TableCell>
                  <TableCell>{m.quantity.toString()}</TableCell>
                  <TableCell>{m.reason}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
