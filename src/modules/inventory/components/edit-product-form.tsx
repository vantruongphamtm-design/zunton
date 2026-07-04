"use client";

import { useActionState } from "react";
import { updateProductAction } from "@/modules/inventory/actions";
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

type Supplier = { id: string; name: string };
type Product = {
  id: string;
  sku: string;
  name: string;
  supplierId: string | null;
  unitPrice: string;
  unitCost: string;
  reorderLevel: string;
};

export function EditProductForm({
  product,
  suppliers,
}: {
  product: Product;
  suppliers: Supplier[];
}) {
  const [state, formAction, pending] = useActionState(
    updateProductAction.bind(null, product.id),
    undefined,
  );

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="sku">SKU</Label>
        <Input id="sku" name="sku" defaultValue={product.sku} required autoFocus />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" defaultValue={product.name} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="supplierId">Supplier</Label>
        <Select name="supplierId" defaultValue={product.supplierId ?? undefined}>
          <SelectTrigger id="supplierId" className="w-full">
            <SelectValue placeholder="None" />
          </SelectTrigger>
          <SelectContent>
            {suppliers.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="unitPrice">Unit price</Label>
        <Input
          id="unitPrice"
          name="unitPrice"
          type="number"
          step="0.01"
          min="0"
          defaultValue={product.unitPrice}
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="unitCost">Unit cost</Label>
        <Input
          id="unitCost"
          name="unitCost"
          type="number"
          step="0.01"
          min="0"
          defaultValue={product.unitCost}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="reorderLevel">Reorder level</Label>
        <Input
          id="reorderLevel"
          name="reorderLevel"
          type="number"
          step="1"
          min="0"
          defaultValue={product.reorderLevel}
        />
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending} className="w-fit">
        {pending ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}
