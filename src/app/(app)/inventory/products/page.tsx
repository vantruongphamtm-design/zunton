import Link from "next/link";
import { listProductsPage } from "@/modules/inventory/service";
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

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = parsePage(pageParam);
  const { items: products, totalPages } = await listProductsPage(page);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Products</h1>
        <Button render={<Link href="/inventory/products/new" />} nativeButton={false}>
          New product
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>SKU</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Supplier</TableHead>
            <TableHead>Unit price</TableHead>
            <TableHead>On hand</TableHead>
            <TableHead>Status</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((p) => (
            <TableRow key={p.id}>
              <TableCell>{p.sku}</TableCell>
              <TableCell>
                <Link href={`/inventory/products/${p.id}`} className="underline">
                  {p.name}
                </Link>
              </TableCell>
              <TableCell>{p.supplier?.name ?? "—"}</TableCell>
              <TableCell>{p.unitPrice.toString()}</TableCell>
              <TableCell>{p.quantityOnHand.toString()}</TableCell>
              <TableCell><StatusBadge status={p.isActive ? "ACTIVE" : "INACTIVE"} /></TableCell>
              <TableCell>
                <Link href={`/inventory/products/${p.id}/edit`} className="underline">
                  Edit
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Pagination page={page} totalPages={totalPages} basePath="/inventory/products" />
    </div>
  );
}
