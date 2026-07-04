import Link from "next/link";
import { listTransactionsPage } from "@/modules/finance/service";
import { CreateTransactionForm } from "@/modules/finance/components/create-transaction-form";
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

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = parsePage(pageParam);
  const { items: transactions, totalPages } = await listTransactionsPage(page);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Transactions</h1>

      <Card>
        <CardHeader>
          <CardTitle>Add a transaction</CardTitle>
        </CardHeader>
        <CardContent>
          <CreateTransactionForm />
        </CardContent>
      </Card>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((t) => (
            <TableRow key={t.id}>
              <TableCell>{t.occurredAt.toLocaleDateString()}</TableCell>
              <TableCell>{t.type}</TableCell>
              <TableCell>{t.category?.name ?? "—"}</TableCell>
              <TableCell>{t.description}</TableCell>
              <TableCell>{t.amount.toString()}</TableCell>
              <TableCell>
                <Link href={`/finance/transactions/${t.id}/edit`} className="underline">
                  Edit
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Pagination page={page} totalPages={totalPages} basePath="/finance/transactions" />
    </div>
  );
}
