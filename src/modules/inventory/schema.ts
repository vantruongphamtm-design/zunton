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

export const createStockMovementSchema = z
  .object({
    productId: z.string().min(1, "Required"),
    type: z.enum(["IN", "OUT", "ADJUSTMENT"]),
    // ADJUSTMENT can be signed (e.g. -5 for shrinkage/damage, +5 for a
    // recount correction); IN/OUT must be a positive quantity.
    quantity: z.coerce.number(),
    reason: z.string().optional(),
  })
  .refine(
    (data) =>
      data.type === "ADJUSTMENT" ? data.quantity !== 0 : data.quantity > 0,
    { message: "Must be greater than 0", path: ["quantity"] },
  );
