"use client";

import { useActionState } from "react";
import { updateSupplierAction, deleteSupplierAction } from "@/modules/inventory/actions";
import { DeleteButton } from "@/components/delete-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Supplier = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
};

export function EditSupplierForm({ supplier }: { supplier: Supplier }) {
  const [state, formAction, pending] = useActionState(
    updateSupplierAction.bind(null, supplier.id),
    undefined,
  );

  return (
    <div className="flex max-w-md flex-col gap-6">
      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" defaultValue={supplier.name} required autoFocus />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" defaultValue={supplier.email ?? ""} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" defaultValue={supplier.phone ?? ""} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="address">Address</Label>
          <Input id="address" name="address" defaultValue={supplier.address ?? ""} />
        </div>
        {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
        <Button type="submit" disabled={pending} className="w-fit">
          {pending ? "Saving..." : "Save changes"}
        </Button>
      </form>

      <DeleteButton
        action={deleteSupplierAction.bind(null, supplier.id)}
        label="Delete supplier"
        confirmMessage={`Delete "${supplier.name}"? This cannot be undone.`}
      />
    </div>
  );
}
