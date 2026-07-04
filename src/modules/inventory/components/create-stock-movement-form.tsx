"use client";

import { useActionState } from "react";
import { createStockMovementAction } from "@/modules/inventory/actions";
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

type Product = { id: string; name: string; sku: string };

export function CreateStockMovementForm({ products }: { products: Product[] }) {
  const [state, formAction, pending] = useActionState(
    createStockMovementAction,
    undefined,
  );

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3">
      <div className="flex flex-col gap-2">
        <Label htmlFor="productId">Product</Label>
        <Select name="productId">
          <SelectTrigger id="productId" className="w-48">
            <SelectValue placeholder="Select product" />
          </SelectTrigger>
          <SelectContent>
            {products.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.sku} — {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="type">Type</Label>
        <Select name="type" defaultValue="IN">
          <SelectTrigger id="type" className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="IN">In</SelectItem>
            <SelectItem value="OUT">Out</SelectItem>
            <SelectItem value="ADJUSTMENT">Adjustment</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="quantity">Quantity</Label>
        <Input
          id="quantity"
          name="quantity"
          type="number"
          step="0.001"
          required
          className="w-28"
        />
        <p className="text-xs text-muted-foreground">
          Adjustment can be negative (e.g. -5 for shrinkage/damage)
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="reason">Reason</Label>
        <Input id="reason" name="reason" className="w-48" />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Record movement"}
      </Button>
      {state?.error && <p className="w-full text-sm text-destructive">{state.error}</p>}
    </form>
  );
}
