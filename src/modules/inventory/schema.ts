import { z } from "zod";

export const createSupplierSchema = z.object({
  name: z.string().min(1, "Required"),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export const createProductSchema = z.object({
  sku: z.string().min(1, "Required"),
  name: z.string().min(1, "Required"),
  supplierId: z.string().optional().or(z.literal("")),
  unitPrice: z.coerce.number().nonnegative(),
  unitCost: z.coerce.number().nonnegative().default(0),
  reorderLevel: z.coerce.number().nonnegative().default(0),
});

export const createStockMovementSchema = z.object({
  productId: z.string().min(1, "Required"),
  type: z.enum(["IN", "OUT", "ADJUSTMENT"]),
  quantity: z.coerce.number().positive("Must be greater than 0"),
  reason: z.string().optional(),
});
