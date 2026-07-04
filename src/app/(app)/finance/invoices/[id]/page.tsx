import { notFound } from "next/navigation";
import { getInvoice } from "@/modules/finance/service";
import { InvoiceStatusActions } from "@/modules/finance/components/invoice-status-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const invoice = await getInvoice(id);
  if (!invoice) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{invoice.code}</h1>
          <p className="text-sm text-muted-foreground">
            {invoice.type} · {invoice.status}
            {invoice.customer ? ` · ${invoice.customer.name}` : ""}
          </p>
        </div>
        <InvoiceStatusActions invoiceId={invoice.id} status={invoice.status} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lines</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Unit price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoice.lines.map((line) => (
                <TableRow key={line.id}>
                  <TableCell>{line.description}</TableCell>
                  <TableCell>{line.quantity.toString()}</TableCell>
                  <TableCell>{line.unitPrice.toString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="mt-4 text-right font-medium">
            Total: {invoice.totalAmount.toString()}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
