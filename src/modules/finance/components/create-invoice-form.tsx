"use client";

import { useActionState, useState } from "react";
import { createInvoiceAction } from "@/modules/finance/actions";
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
type Line = { description: string; quantity: string; unitPrice: string };

export function CreateInvoiceForm({ customers }: { customers: Customer[] }) {
  const [state, formAction, pending] = useActionState(createInvoiceAction, undefined);
  const [type, setType] = useState<"SALES" | "PURCHASE">("SALES");
  const [lines, setLines] = useState<Line[]>([
    { description: "", quantity: "1", unitPrice: "" },
  ]);

  function updateLine(index: number, patch: Partial<Line>) {
    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  }

  function addLine() {
    setLines((prev) => [...prev, { description: "", quantity: "1", unitPrice: "" }]);
  }

  function removeLine(index: number) {
    setLines((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-4">
      <input
        type="hidden"
        name="linesJson"
        value={JSON.stringify(
          lines
            .filter((l) => l.description)
            .map((l) => ({
              description: l.description,
              quantity: Number(l.quantity),
              unitPrice: Number(l.unitPrice),
            })),
        )}
      />

      <div className="flex flex-col gap-2">
        <Label htmlFor="type">Type</Label>
        <Select
          name="type"
          value={type}
          onValueChange={(value) => setType((value as "SALES" | "PURCHASE") ?? "SALES")}
        >
          <SelectTrigger id="type" className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="SALES">Sales</SelectItem>
            <SelectItem value="PURCHASE">Purchase</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {type === "SALES" && (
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
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="dueDate">Due date</Label>
        <Input id="dueDate" name="dueDate" type="date" />
      </div>

      <div className="flex flex-col gap-2">
        <Label>Lines</Label>
        {lines.map((line, index) => (
          <div key={index} className="flex items-end gap-2">
            <Input
              placeholder="Description"
              className="w-56"
              value={line.description}
              onChange={(e) => updateLine(index, { description: e.target.value })}
            />
            <Input
              type="number"
              step="0.001"
              min="0"
              placeholder="Qty"
              className="w-20"
              value={line.quantity}
              onChange={(e) => updateLine(index, { quantity: e.target.value })}
            />
            <Input
              type="number"
              step="0.01"
              min="0"
              placeholder="Unit price"
              className="w-28"
              value={line.unitPrice}
              onChange={(e) => updateLine(index, { unitPrice: e.target.value })}
            />
            <Button
              type="button"
              variant="ghost"
              onClick={() => removeLine(index)}
              disabled={lines.length === 1}
            >
              Remove
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" className="w-fit" onClick={addLine}>
          Add line
        </Button>
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending} className="w-fit">
        {pending ? "Saving..." : "Create invoice"}
      </Button>
    </form>
  );
}
