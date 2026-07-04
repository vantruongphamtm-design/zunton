import "server-only";
import { db } from "@/server/db";
import { getTenantContext } from "@/server/tenant-context";
import { can } from "@/server/rbac";
import {
  supplierRepository,
  productRepository,
  stockMovementRepository,
} from "@/modules/inventory/repository";
import {
  createSupplierSchema,
  createProductSchema,
  createStockMovementSchema,
} from "@/modules/inventory/schema";
import { DEFAULT_PAGE_SIZE, toPaginatedResult } from "@/lib/pagination";

export async function listSuppliers() {
  const ctx = await getTenantContext();
  return supplierRepository.list(ctx.companyId);
}

export async function listSuppliersPage(page: number) {
  const ctx = await getTenantContext();
  const skip = (page - 1) * DEFAULT_PAGE_SIZE;
  const { items, total } = await supplierRepository.listPage(
    ctx.companyId,
    skip,
    DEFAULT_PAGE_SIZE,
  );
  return toPaginatedResult(items, total, page, DEFAULT_PAGE_SIZE);
}

export async function getSupplier(id: string) {
  const ctx = await getTenantContext();
  return supplierRepository.getById(ctx.companyId, id);
}

export async function createSupplier(input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "inventory:write")) throw new Error("Forbidden");

  const data = createSupplierSchema.parse(input);
  return supplierRepository.create(ctx.companyId, {
    name: data.name,
    email: data.email || null,
    phone: data.phone || null,
    address: data.address || null,
  });
}

export async function updateSupplier(id: string, input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "inventory:write")) throw new Error("Forbidden");

  const data = createSupplierSchema.parse(input);
  return supplierRepository.update(ctx.companyId, id, {
    name: data.name,
    email: data.email || null,
    phone: data.phone || null,
    address: data.address || null,
  });
}

export async function deleteSupplier(id: string) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "inventory:write")) throw new Error("Forbidden");

  try {
    const result = await supplierRepository.delete(ctx.companyId, id);
    if (result.count === 0) throw new Error("Supplier not found.");
  } catch (error) {
    if ((error as { code?: string }).code === "P2003") {
      throw new Error("Cannot delete a supplier that still has products linked to it.");
    }
    throw error;
  }
}

export async function listProducts() {
  const ctx = await getTenantContext();
  return productRepository.list(ctx.companyId);
}

export async function listProductsPage(page: number) {
  const ctx = await getTenantContext();
  const skip = (page - 1) * DEFAULT_PAGE_SIZE;
  const { items, total } = await productRepository.listPage(
    ctx.companyId,
    skip,
    DEFAULT_PAGE_SIZE,
  );
  return toPaginatedResult(items, total, page, DEFAULT_PAGE_SIZE);
}

export async function getProduct(id: string) {
  const ctx = await getTenantContext();
  return productRepository.getById(ctx.companyId, id);
}

export async function createProduct(input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "inventory:write")) throw new Error("Forbidden");

  const data = createProductSchema.parse(input);

  const existing = await productRepository.findBySku(ctx.companyId, data.sku);
  if (existing) {
    throw new Error("A product with this SKU already exists.");
  }

  return productRepository.create(ctx.companyId, {
    sku: data.sku,
    name: data.name,
    supplierId: data.supplierId || null,
    unitPrice: data.unitPrice,
    unitCost: data.unitCost,
    reorderLevel: data.reorderLevel,
  });
}

export async function updateProduct(id: string, input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "inventory:write")) throw new Error("Forbidden");

  const data = createProductSchema.parse(input);

  const existing = await productRepository.findBySku(ctx.companyId, data.sku);
  if (existing && existing.id !== id) {
    throw new Error("A product with this SKU already exists.");
  }

  return productRepository.update(ctx.companyId, id, {
    sku: data.sku,
    name: data.name,
    supplierId: data.supplierId || null,
    unitPrice: data.unitPrice,
    unitCost: data.unitCost,
    reorderLevel: data.reorderLevel,
  });
}

export async function setProductActive(id: string, isActive: boolean) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "inventory:write")) throw new Error("Forbidden");
  return productRepository.setActive(ctx.companyId, id, isActive);
}

export async function listStockMovements() {
  const ctx = await getTenantContext();
  return stockMovementRepository.list(ctx.companyId);
}

export async function listStockMovementsPage(page: number) {
  const ctx = await getTenantContext();
  const skip = (page - 1) * DEFAULT_PAGE_SIZE;
  const { items, total } = await stockMovementRepository.listPage(
    ctx.companyId,
    skip,
    DEFAULT_PAGE_SIZE,
  );
  return toPaginatedResult(items, total, page, DEFAULT_PAGE_SIZE);
}

export async function createStockMovement(input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "inventory:write")) throw new Error("Forbidden");

  const data = createStockMovementSchema.parse(input);

  const product = await productRepository.getById(ctx.companyId, data.productId);
  if (!product) {
    throw new Error("Product not found.");
  }

  const delta =
    data.type === "OUT" ? -data.quantity : data.quantity;

  if (data.type === "OUT" && Number(product.quantityOnHand) < data.quantity) {
    throw new Error("Not enough stock on hand for this product.");
  }

  return db.$transaction(async (tx) => {
    const movement = await stockMovementRepository.create(tx, ctx.companyId, {
      productId: data.productId,
      type: data.type,
      quantity: data.quantity,
      reason: data.reason || null,
      createdById: ctx.userId,
    });
    await productRepository.adjustQuantity(tx, ctx.companyId, data.productId, delta);
    return movement;
  });
}
