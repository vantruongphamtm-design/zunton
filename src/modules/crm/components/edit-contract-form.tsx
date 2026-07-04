"use client";

import { useActionState } from "react";
import { updateContractAction, deleteContractAction } from "@/modules/crm/actions";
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

type Customer = { id: string; name: string };
type Contract = {
  id: string;
  title: string;
  customerId: string;
  status: "DRAFT" | "ACTIVE" | "EXPIRED" | "TERMINATED";
  value: string;
  startDate: string;
  endDate: string | null;
};

export function EditContractForm({
  contract,
  customers,
}: {
  contract: Contract;
  customers: Customer[];
}) {
  const [state, formAction, pending] = useActionState(
    updateContractAction.bind(null, contract.id),
    undefined,
  );

  return (
    <div className="flex max-w-md flex-col gap-6">
      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="customerId">Customer</Label>
          <Select name="customerId" defaultValue={contract.customerId}>
            <SelectTrigger id="customerId" className="w-full">
              <SelectValue placeholder="Select customer" />
            </SelectTrigger>
            <SelectContent>
              {customers.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="title">Title</Label>
          <Input id="title" name="title" defaultValue={contract.title} required autoFocus />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="status">Status</Label>
          <Select name="status" defaultValue={contract.status}>
            <SelectTrigger id="status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="DRAFT">Draft</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="EXPIRED">Expired</SelectItem>
              <SelectItem value="TERMINATED">Terminated</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="value">Value</Label>
          <Input
            id="value"
            name="value"
            type="number"
            step="0.01"
            min="0"
            defaultValue={contract.value}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="startDate">Start date</Label>
          <Input id="startDate" name="startDate" type="date" defaultValue={contract.startDate} required />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="endDate">End date</Label>
          <Input id="endDate" name="endDate" type="date" defaultValue={contract.endDate ?? ""} />
        </div>
        {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
        <Button type="submit" disabled={pending} className="w-fit">
          {pending ? "Saving..." : "Save changes"}
        </Button>
      </form>

      <DeleteButton
        action={deleteContractAction.bind(null, contract.id)}
        label="Delete contract"
        confirmMessage={`Delete "${contract.title}"? This cannot be undone.`}
      />
    </div>
  );
}
