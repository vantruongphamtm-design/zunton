import { describe, it, expect, afterAll } from "vitest";
import { db } from "@/server/db";
import { invoiceRepository } from "@/modules/finance/repository";

describe("invoiceRepository tenant isolation", () => {
  const createdCompanyIds: string[] = [];

  afterAll(async () => {
    await db.company.deleteMany({ where: { id: { in: createdCompanyIds } } });
  });

  it("does not return an invoice that belongs to a different company", async () => {
    const companyA = await db.company.create({
      data: { name: "Finance Isolation Co A", slug: `finance-isolation-a-${Date.now()}` },
    });
    const companyB = await db.company.create({
      data: { name: "Finance Isolation Co B", slug: `finance-isolation-b-${Date.now()}` },
    });
    createdCompanyIds.push(companyA.id, companyB.id);

    const invoiceA = await db.$transaction((tx) =>
      invoiceRepository.create(tx, companyA.id, {
        type: "PURCHASE",
        customerId: null,
        code: "INV-TEST-0001",
        dueDate: null,
        totalAmount: 100,
        lines: [{ description: "Test line", quantity: 1, unitPrice: 100 }],
      }),
    );

    const result = await invoiceRepository.getById(companyB.id, invoiceA.id);
    expect(result).toBeNull();

    const sameCompanyResult = await invoiceRepository.getById(companyA.id, invoiceA.id);
    expect(sameCompanyResult?.id).toBe(invoiceA.id);
  });
});
