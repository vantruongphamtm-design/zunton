"use client";

import { useActionState } from "react";
import { createTransactionAction } from "@/modules/finance/actions";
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

export function CreateTransactionForm() {
  const [state, formAction, pending] = useActionState(
    createTransactionAction,
    undefined,
  );

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3">
      <div className="flex flex-col gap-2">
        <Label htmlFor="type">Type</Label>
        <Select name="type" defaultValue="INCOME">
          <SelectTrigger id="type" className="w-32">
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
        <Input id="amount" name="amount" type="number" step="0.01" min="0" required className="w-28" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="categoryName">Category</Label>
        <Input id="categoryName" name="categoryName" className="w-36" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="description">Description</Label>
        <Input id="description" name="description" className="w-48" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="occurredAt">Date</Label>
        <Input id="occurredAt" name="occurredAt" type="date" />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Add transaction"}
      </Button>
      {state?.error && <p className="w-full text-sm text-destructive">{state.error}</p>}
    </form>
  );
}
