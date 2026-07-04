"use client";

import { useActionState } from "react";
import { toggleProductActiveAction } from "@/modules/inventory/actions";
import { Button } from "@/components/ui/button";

export function ToggleProductActiveButton({
  productId,
  isActive,
}: {
  productId: string;
  isActive: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    toggleProductActiveAction.bind(null, productId, !isActive),
    undefined,
  );

  return (
    <form action={formAction} className="flex flex-col items-start gap-1">
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? "Saving..." : isActive ? "Deactivate product" : "Reactivate product"}
      </Button>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
    </form>
  );
}
