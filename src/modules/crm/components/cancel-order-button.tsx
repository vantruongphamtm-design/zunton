"use client";

import { useActionState } from "react";
import { cancelSalesOrderAction } from "@/modules/crm/actions";
import { Button } from "@/components/ui/button";

export function CancelOrderButton({ orderId }: { orderId: string }) {
  const [state, formAction, pending] = useActionState(
    cancelSalesOrderAction.bind(null, orderId),
    undefined,
  );

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!confirm("Cancel this order?")) e.preventDefault();
      }}
      className="flex flex-col items-start gap-1"
    >
      <Button type="submit" variant="destructive" disabled={pending}>
        {pending ? "Cancelling..." : "Cancel order"}
      </Button>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
    </form>
  );
}
