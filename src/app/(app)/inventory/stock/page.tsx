import { listStockMovementsPage, listProducts } from "@/modules/inventory/service";
import { CreateStockMovementForm } from "@/modules/inventory/components/create-stock-movement-form";
import { parsePage } from "@/lib/pagination";
import { Pagination } from "@/components/pagination";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function StockPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = parsePage(pageParam);
  const [{ items: movements, totalPages }, products] = await Promise.all([
    listStockMovementsPage(page),
    listProducts(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Stock movements</h1>

      <Card>
        <CardHeader>
          <CardTitle>Record a movement</CardTitle>
        </CardHeader>
        <CardContent>
          <CreateStockMovementForm
            products={products.map((p) => ({ id: p.id, name: p.name, sku: p.sku }))}
          />
        </CardContent>
      </Card>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Product</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Quantity</TableHead>
            <TableHead>Reason</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {movements.map((m) => (
            <TableRow key={m.id}>
              <TableCell>{m.createdAt.toLocaleString()}</TableCell>
              <TableCell>{m.product.name}</TableCell>
              <TableCell>{m.type}</TableCell>
              <TableCell>{m.quantity.toString()}</TableCell>
              <TableCell>{m.reason}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Pagination page={page} totalPages={totalPages} basePath="/inventory/stock" />
    </div>
  );
}
