"use client";

import { useActionState } from "react";
import { setInvoiceStatusAction } from "@/modules/finance/actions";
import { Button } from "@/components/ui/button";

type InvoiceStatus = "DRAFT" | "SENT" | "PAID" | "OVERDUE" | "CANCELLED";

function StatusButton({
  invoiceId,
  status,
  label,
  variant,
}: {
  invoiceId: string;
  status: InvoiceStatus;
  label: string;
  variant?: "default" | "outline" | "destructive";
}) {
  const [state, formAction, pending] = useActionState(
    setInvoiceStatusAction.bind(null, invoiceId, status),
    undefined,
  );
  return (
    <form action={formAction} className="flex flex-col items-start gap-1">
      <Button type="submit" variant={variant} disabled={pending}>
        {pending ? "Saving..." : label}
      </Button>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
    </form>
  );
}

export function InvoiceStatusActions({
  invoiceId,
  status,
}: {
  invoiceId: string;
  status: InvoiceStatus;
}) {
  if (status === "PAID" || status === "CANCELLED") return null;

  return (
    <div className="flex gap-2">
      {status === "DRAFT" && (
        <StatusButton invoiceId={invoiceId} status="SENT" label="Mark as sent" />
      )}
      {(status === "SENT" || status === "OVERDUE") && (
        <StatusButton invoiceId={invoiceId} status="PAID" label="Mark as paid" />
      )}
      <StatusButton
        invoiceId={invoiceId}
        status="CANCELLED"
        label="Cancel invoice"
        variant="destructive"
      />
    </div>
  );
}
