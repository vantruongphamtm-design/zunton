import { notFound } from "next/navigation";
import { getTransaction } from "@/modules/finance/service";
import { EditTransactionForm } from "@/modules/finance/components/edit-transaction-form";

export default async function EditTransactionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const transaction = await getTransaction(id);
  if (!transaction) notFound();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Edit transaction</h1>
      <EditTransactionForm
        transaction={{
          id: transaction.id,
          type: transaction.type,
          amount: transaction.amount.toString(),
          categoryName: transaction.category?.name ?? "",
          description: transaction.description,
          occurredAt: transaction.occurredAt.toISOString().slice(0, 10),
        }}
      />
    </div>
  );
}
