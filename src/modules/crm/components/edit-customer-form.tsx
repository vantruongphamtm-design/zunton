"use client";

import { useActionState } from "react";
import { updateCustomerAction, deleteCustomerAction } from "@/modules/crm/actions";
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

type Customer = {
  id: string;
  name: string;
  type: "ORGANIZATION" | "INDIVIDUAL";
  email: string | null;
  phone: string | null;
  taxCode: string | null;
  address: string | null;
  notes: string | null;
};

export function EditCustomerForm({ customer }: { customer: Customer }) {
  const [state, formAction, pending] = useActionState(
    updateCustomerAction.bind(null, customer.id),
    undefined,
  );

  return (
    <div className="flex max-w-md flex-col gap-6">
      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" defaultValue={customer.name} required autoFocus />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="type">Type</Label>
          <Select name="type" defaultValue={customer.type}>
            <SelectTrigger id="type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ORGANIZATION">Organization</SelectItem>
              <SelectItem value="INDIVIDUAL">Individual</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" defaultValue={customer.email ?? ""} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" defaultValue={customer.phone ?? ""} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="taxCode">Tax code</Label>
          <Input id="taxCode" name="taxCode" defaultValue={customer.taxCode ?? ""} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="address">Address</Label>
          <Input id="address" name="address" defaultValue={customer.address ?? ""} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="notes">Notes</Label>
          <Input id="notes" name="notes" defaultValue={customer.notes ?? ""} />
        </div>
        {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
        <Button type="submit" disabled={pending} className="w-fit">
          {pending ? "Saving..." : "Save changes"}
        </Button>
      </form>

      <DeleteButton
        action={deleteCustomerAction.bind(null, customer.id)}
        label="Delete customer"
        confirmMessage={`Delete "${customer.name}"? This cannot be undone.`}
      />
    </div>
  );
}
