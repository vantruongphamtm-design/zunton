import { describe, it, expect, afterAll, vi } from "vitest";
import { db } from "@/server/db";
import { createStockMovement } from "@/modules/inventory/service";
import { getTenantContext } from "@/server/tenant-context";

vi.mock("@/server/tenant-context", () => ({
  getTenantContext: vi.fn(),
}));

const mockedGetTenantContext = vi.mocked(getTenantContext);

async function setup() {
  const company = await db.company.create({
    data: { name: "Stock Co", slug: `stock-co-${Date.now()}-${Math.random()}` },
  });
  const product = await db.product.create({
    data: {
      companyId: company.id,
      sku: `SKU-${Date.now()}-${Math.random()}`,
      name: "Stock Test Product",
      unitPrice: 10,
      unitCost: 5,
      quantityOnHand: 100,
    },
  });
  mockedGetTenantContext.mockResolvedValue({
    userId: "test-user",
    companyId: company.id,
    role: "OWNER",
  });
  return { company, product };
}

describe("createStockMovement", () => {
  const createdCompanyIds: string[] = [];

  afterAll(async () => {
    await db.company.deleteMany({ where: { id: { in: createdCompanyIds } } });
  });

  it("increases quantityOnHand for an IN movement", async () => {
    const { company, product } = await setup();
    createdCompanyIds.push(company.id);

    await createStockMovement({ productId: product.id, type: "IN", quantity: 15 });

    const updated = await db.product.findUniqueOrThrow({ where: { id: product.id } });
    expect(Number(updated.quantityOnHand)).toBe(115);
  });

  it("decreases quantityOnHand for an OUT movement", async () => {
    const { company, product } = await setup();
    createdCompanyIds.push(company.id);

    await createStockMovement({ productId: product.id, type: "OUT", quantity: 30 });

    const updated = await db.product.findUniqueOrThrow({ where: { id: product.id } });
    expect(Number(updated.quantityOnHand)).toBe(70);
  });

  it("rejects an OUT movement that would take stock below zero", async () => {
    const { company, product } = await setup();
    createdCompanyIds.push(company.id);

    await expect(
      createStockMovement({ productId: product.id, type: "OUT", quantity: 500 }),
    ).rejects.toThrow("Not enough stock");

    const updated = await db.product.findUniqueOrThrow({ where: { id: product.id } });
    expect(Number(updated.quantityOnHand)).toBe(100);
  });

  it("applies a positive ADJUSTMENT as an increase", async () => {
    const { company, product } = await setup();
    createdCompanyIds.push(company.id);

    await createStockMovement({ productId: product.id, type: "ADJUSTMENT", quantity: 8 });

    const updated = await db.product.findUniqueOrThrow({ where: { id: product.id } });
    expect(Number(updated.quantityOnHand)).toBe(108);
  });

  it("applies a negative ADJUSTMENT as a decrease (e.g. shrinkage/damage)", async () => {
    const { company, product } = await setup();
    createdCompanyIds.push(company.id);

    await createStockMovement({ productId: product.id, type: "ADJUSTMENT", quantity: -8 });

    const updated = await db.product.findUniqueOrThrow({ where: { id: product.id } });
    expect(Number(updated.quantityOnHand)).toBe(92);
  });

  it("rejects a negative ADJUSTMENT that would take stock below zero", async () => {
    const { company, product } = await setup();
    createdCompanyIds.push(company.id);

    await expect(
      createStockMovement({ productId: product.id, type: "ADJUSTMENT", quantity: -500 }),
    ).rejects.toThrow("Not enough stock");

    const updated = await db.product.findUniqueOrThrow({ where: { id: product.id } });
    expect(Number(updated.quantityOnHand)).toBe(100);
  });
});
