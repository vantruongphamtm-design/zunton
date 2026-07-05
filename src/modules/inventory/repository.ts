import "server-only";
import { db } from "@/server/db";
import type { Prisma } from "@/generated/prisma/client";
import type { StockMovementType } from "@/generated/prisma/enums";

export const supplierRepository = {
  // Unpaginated — used for dropdowns (product forms) where the full list
  // is needed, not just one page.
  list(companyId: string) {
    return db.supplier.findMany({ where: { companyId }, orderBy: { name: "asc" } });
  },
  async listPage(companyId: string, skip: number, take: number) {
    const [items, total] = await Promise.all([
      db.supplier.findMany({ where: { companyId }, orderBy: { name: "asc" }, skip, take }),
      db.supplier.count({ where: { companyId } }),
    ]);
    return { items, total };
  },
  getById(companyId: string, id: string) {
    return db.supplier.findFirst({ where: { id, companyId } });
  },
  create(companyId: string, data: Prisma.SupplierCreateWithoutCompanyInput) {
    return db.supplier.create({ data: { ...data, companyId } });
  },
  update(
    companyId: string,
    id: string,
    data: Prisma.SupplierUpdateWithoutCompanyInput,
  ) {
    return db.supplier.updateMany({ where: { id, companyId }, data });
  },
  delete(companyId: string, id: string) {
    return db.supplier.deleteMany({ where: { id, companyId } });
  },
};

export const productRepository = {
  // Unpaginated — used for dropdowns (order/invoice/stock forms) and
  // dashboard aggregation where the full list is needed.
  list(companyId: string) {
    return db.product.findMany({
      where: { companyId },
      include: { supplier: true },
      orderBy: { name: "asc" },
    });
  },
  async listPage(companyId: string, skip: number, take: number) {
    const [items, total] = await Promise.all([
      db.product.findMany({
        where: { companyId },
        include: { supplier: true },
        orderBy: { name: "asc" },
        skip,
        take,
      }),
      db.product.count({ where: { companyId } }),
    ]);
    return { items, total };
  },
  getById(companyId: string, id: string) {
    return db.product.findFirst({
      where: { id, companyId },
      include: { supplier: true },
    });
  },
  findBySku(companyId: string, sku: string) {
    return db.product.findFirst({ where: { companyId, sku } });
  },
  create(
    companyId: string,
    data: {
      sku: string;
      name: string;
      supplierId: string | null;
      unitPrice: number;
      unitCost: number;
      reorderLevel: number;
    },
  ) {
    return db.product.create({ data: { ...data, companyId } });
  },
  // Only called from within a $transaction alongside a StockMovement insert
  // (see stockMovementRepository.create) — never mutated independently, so
  // this cached value can never drift from the movement history.
  adjustQuantity(
    tx: Prisma.TransactionClient,
    companyId: string,
    productId: string,
    delta: number,
  ) {
    return tx.product.updateMany({
      where: { id: productId, companyId },
      data: { quantityOnHand: { increment: delta } },
    });
  },
  update(
    companyId: string,
    id: string,
    data: {
      sku: string;
      name: string;
      supplierId: string | null;
      unitPrice: number;
      unitCost: number;
      reorderLevel: number;
    },
  ) {
    return db.product.updateMany({ where: { id, companyId }, data });
  },
  // Products with movement/order history are never hard-deleted — only
  // deactivated, so past stock movements and sales order items keep a
  // valid reference.
  setActive(companyId: string, id: string, isActive: boolean) {
    return db.product.updateMany({ where: { id, companyId }, data: { isActive } });
  },
};

export const stockMovementRepository = {
  // Unpaginated — used to filter movement history for a single product on
  // its detail page.
  list(companyId: string) {
    return db.stockMovement.findMany({
      where: { companyId },
      include: { product: true },
      orderBy: { createdAt: "desc" },
    });
  },
  async listPage(companyId: string, skip: number, take: number) {
    const [items, total] = await Promise.all([
      db.stockMovement.findMany({
        where: { companyId },
        include: { product: true },
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      db.stockMovement.count({ where: { companyId } }),
    ]);
    return { items, total };
  },
  create(
    tx: Prisma.TransactionClient,
    companyId: string,
    data: {
      productId: string;
      type: StockMovementType;
      quantity: number;
      reason: string | null;
      createdById: string;
    },
  ) {
    return tx.stockMovement.create({ data: { ...data, companyId } });
  },
  // Wraps the movement insert and the Product.quantityOnHand adjustment in
  // one transaction so the service layer never needs to import
  // `@/server/db` itself — see CONTRIBUTING.md's "only repository files
  // touch the database" rule.
  createWithAdjustment(
    companyId: string,
    data: {
      productId: string;
      type: StockMovementType;
      quantity: number;
      reason: string | null;
      createdById: string;
      delta: number;
    },
  ) {
    return db.$transaction(async (tx) => {
      const movement = await this.create(tx, companyId, {
        productId: data.productId,
        type: data.type,
        quantity: data.quantity,
        reason: data.reason,
        createdById: data.createdById,
      });
      await productRepository.adjustQuantity(tx, companyId, data.productId, data.delta);
      return movement;
    });
  },
};
