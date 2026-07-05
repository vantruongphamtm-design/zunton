import { Badge, type badgeVariants } from "@/components/ui/badge";
import type { VariantProps } from "class-variance-authority";

type BadgeVariant = VariantProps<typeof badgeVariants>["variant"];

const SUCCESS_STATUSES = new Set([
  "ACTIVE",
  "CONFIRMED",
  "FULFILLED",
  "APPROVED",
  "PAID",
  "PRESENT",
]);
const DESTRUCTIVE_STATUSES = new Set([
  "CANCELLED",
  "TERMINATED",
  "EXPIRED",
  "OVERDUE",
  "ABSENT",
  "INACTIVE",
]);

function variantForStatus(status: string): BadgeVariant {
  if (SUCCESS_STATUSES.has(status)) return "success";
  if (DESTRUCTIVE_STATUSES.has(status)) return "destructive";
  return "secondary";
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge variant={variantForStatus(status)}>{status.replace(/_/g, " ")}</Badge>
  );
}
