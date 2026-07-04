import "server-only";
import type { Prisma } from "@/generated/prisma/client";

/**
 * Atomically returns the next number in a per-company, per-key sequence
 * (e.g. "sales_order", "invoice_sales") for generating human-readable
 * codes like SO-0001. Must be called inside a `$transaction` — the upsert's
 * row lock is what prevents two concurrent requests from computing the
 * same number.
 */
export async function nextSequence(
  tx: Prisma.TransactionClient,
  companyId: string,
  key: string,
): Promise<number> {
  const result = await tx.companySequence.upsert({
    where: { companyId_key: { companyId, key } },
    create: { companyId, key, value: 1 },
    update: { value: { increment: 1 } },
  });
  return result.value;
}
