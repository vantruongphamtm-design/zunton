"use client";

import { useActionState, useState } from "react";
import { createSalesOrderAction } from "@/modules/crm/actions";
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
type Product = { id: string; name: string; sku: string; unitPrice: string };

type LineItem = { productId: string; quantity: string; unitPrice: string };

export function CreateSalesOrderForm({
  customers,
  products,
}: {
  customers: Customer[];
  products: Product[];
}) {
  const [state, formAction, pending] = useActionState(
    createSalesOrderAction,
    undefined,
  );
  const [items, setItems] = useState<LineItem[]>([
    { productId: "", quantity: "1", unitPrice: "" },
  ]);

  function updateItem(index: number, patch: Partial<LineItem>) {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  }

  function addItem() {
    setItems((prev) => [...prev, { productId: "", quantity: "1", unitPrice: "" }]);
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-4">
      <input
        type="hidden"
        name="itemsJson"
        value={JSON.stringify(
          items.filter((i) => i.productId).map((i) => ({
            productId: i.productId,
            quantity: Number(i.quantity),
            unitPrice: Number(i.unitPrice),
          })),
        )}
      />

      <div className="flex flex-col gap-2">
        <Label htmlFor="customerId">Customer</Label>
        <Select name="customerId">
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
        <Label>Line items</Label>
        {items.map((item, index) => (
          <div key={index} className="flex items-end gap-2">
            <Select
              value={item.productId}
              onValueChange={(value) => {
                const productId = value ?? "";
                const product = products.find((p) => p.id === productId);
                updateItem(index, {
                  productId,
                  unitPrice: product?.unitPrice ?? item.unitPrice,
                });
              }}
            >
              <SelectTrigger className="w-56">
                <SelectValue placeholder="Product" />
              </SelectTrigger>
              <SelectContent>
                {products.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.sku} — {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="number"
              step="0.001"
              min="0"
              placeholder="Qty"
              className="w-20"
              value={item.quantity}
              onChange={(e) => updateItem(index, { quantity: e.target.value })}
            />
            <Input
              type="number"
              step="0.01"
              min="0"
              placeholder="Unit price"
              className="w-28"
              value={item.unitPrice}
              onChange={(e) => updateItem(index, { unitPrice: e.target.value })}
            />
            <Button
              type="button"
              variant="ghost"
              onClick={() => removeItem(index)}
              disabled={items.length === 1}
            >
              Remove
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" className="w-fit" onClick={addItem}>
          Add item
        </Button>
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending} className="w-fit">
        {pending ? "Saving..." : "Create order"}
      </Button>
    </form>
  );
}
