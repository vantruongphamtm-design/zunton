"use client";

import { useActionState } from "react";
import { markPayrollPaidAction, deletePayrollAction } from "@/modules/hr/actions";
import { DeleteButton } from "@/components/delete-button";
import { Button } from "@/components/ui/button";

export function PayrollActions({
  payrollId,
  status,
}: {
  payrollId: string;
  status: "DRAFT" | "APPROVED" | "PAID";
}) {
  const [state, formAction, pending] = useActionState(
    markPayrollPaidAction.bind(null, payrollId),
    undefined,
  );

  if (status === "PAID") return null;

  return (
    <div className="flex items-center gap-2">
      <form action={formAction}>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Saving..." : "Mark paid"}
        </Button>
        {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      </form>
      {status === "DRAFT" && (
        <DeleteButton action={deletePayrollAction.bind(null, payrollId)} label="Delete" />
      )}
    </div>
  );
}
