"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";

type ActionState = { error?: string } | undefined;

export function DeleteButton({
  action,
  label = "Delete",
  confirmMessage = "Are you sure? This cannot be undone.",
}: {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>;
  label?: string;
  confirmMessage?: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!confirm(confirmMessage)) e.preventDefault();
      }}
      className="flex flex-col items-start gap-1"
    >
      <Button type="submit" variant="destructive" disabled={pending}>
        {pending ? "Deleting..." : label}
      </Button>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
    </form>
  );
}
