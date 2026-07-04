import { describe, it, expect, afterAll } from "vitest";
import { db } from "@/server/db";
import { productRepository } from "@/modules/inventory/repository";

describe("productRepository tenant isolation", () => {
  const createdCompanyIds: string[] = [];

  afterAll(async () => {
    await db.company.deleteMany({ where: { id: { in: createdCompanyIds } } });
  });

  it("does not return a product that belongs to a different company", async () => {
    const companyA = await db.company.create({
      data: { name: "Isolation Test Co A", slug: `isolation-test-a-${Date.now()}` },
    });
    const companyB = await db.company.create({
      data: { name: "Isolation Test Co B", slug: `isolation-test-b-${Date.now()}` },
    });
    createdCompanyIds.push(companyA.id, companyB.id);

    const productA = await productRepository.create(companyA.id, {
      sku: "ISO-001",
      name: "Isolation Widget",
      supplierId: null,
      unitPrice: 10,
      unitCost: 5,
      reorderLevel: 0,
    });

    const result = await productRepository.getById(companyB.id, productA.id);
    expect(result).toBeNull();

    const sameCompanyResult = await productRepository.getById(companyA.id, productA.id);
    expect(sameCompanyResult?.id).toBe(productA.id);
  });
});
