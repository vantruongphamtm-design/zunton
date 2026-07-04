import { z } from "zod";

export const invoiceLineSchema = z.object({
  description: z.string().min(1),
  quantity: z.coerce.number().positive(),
  unitPrice: z.coerce.number().nonnegative(),
});

export const createInvoiceSchema = z.object({
  type: z.enum(["SALES", "PURCHASE"]),
  customerId: z.string().optional().or(z.literal("")),
  dueDate: z.coerce.date().optional().nullable(),
  lines: z.array(invoiceLineSchema).min(1, "Add at least one line"),
});

export const createTransactionSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  amount: z.coerce.number().positive(),
  categoryName: z.string().optional().or(z.literal("")),
  description: z.string().optional(),
  occurredAt: z.coerce.date().optional(),
});
