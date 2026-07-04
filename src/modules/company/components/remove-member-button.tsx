"use client";

import { useActionState } from "react";
import { removeMemberAction } from "@/modules/company/actions";
import { Button } from "@/components/ui/button";

export function RemoveMemberButton({ memberId }: { memberId: string }) {
  const [state, formAction, pending] = useActionState(
    removeMemberAction.bind(null, memberId),
    undefined,
  );

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!confirm("Remove this member from the company?")) e.preventDefault();
      }}
      className="flex flex-col items-start gap-1"
    >
      <Button type="submit" variant="destructive" size="sm" disabled={pending}>
        {pending ? "Removing..." : "Remove"}
      </Button>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
    </form>
  );
}
