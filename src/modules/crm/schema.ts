import { z } from "zod";

export const createCustomerSchema = z.object({
  name: z.string().min(1, "Required"),
  type: z.enum(["INDIVIDUAL", "ORGANIZATION"]),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  taxCode: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
});

export const salesOrderItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().positive(),
  unitPrice: z.coerce.number().nonnegative(),
});

export const createSalesOrderSchema = z.object({
  customerId: z.string().min(1, "Required"),
  items: z.array(salesOrderItemSchema).min(1, "Add at least one line item"),
});

export const createContractSchema = z.object({
  customerId: z.string().min(1, "Required"),
  title: z.string().min(1, "Required"),
  status: z.enum(["DRAFT", "ACTIVE", "EXPIRED", "TERMINATED"]).optional(),
  value: z.coerce.number().nonnegative(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional().nullable(),
});
