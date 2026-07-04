"use client";

import { useActionState } from "react";
import { updateTransactionAction, deleteTransactionAction } from "@/modules/finance/actions";
import { DeleteButton } from "@/components/delete-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Transaction = {
  id: string;
  type: "INCOME" | "EXPENSE";
  amount: string;
  categoryName: string;
  description: string | null;
  occurredAt: string;
};

export function EditTransactionForm({ transaction }: { transaction: Transaction }) {
  const [state, formAction, pending] = useActionState(
    updateTransactionAction.bind(null, transaction.id),
    undefined,
  );

  return (
    <div className="flex max-w-md flex-col gap-6">
      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="type">Type</Label>
          <Select name="type" defaultValue={transaction.type}>
            <SelectTrigger id="type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="INCOME">Income</SelectItem>
              <SelectItem value="EXPENSE">Expense</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="amount">Amount</Label>
          <Input
            id="amount"
            name="amount"
            type="number"
            step="0.01"
            min="0"
            defaultValue={transaction.amount}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="categoryName">Category</Label>
          <Input id="categoryName" name="categoryName" defaultValue={transaction.categoryName} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="description">Description</Label>
          <Input id="description" name="description" defaultValue={transaction.description ?? ""} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="occurredAt">Date</Label>
          <Input id="occurredAt" name="occurredAt" type="date" defaultValue={transaction.occurredAt} />
        </div>
        {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
        <Button type="submit" disabled={pending} className="w-fit">
          {pending ? "Saving..." : "Save changes"}
        </Button>
      </form>

      <DeleteButton
        action={deleteTransactionAction.bind(null, transaction.id)}
        label="Delete transaction"
      />
    </div>
  );
}
