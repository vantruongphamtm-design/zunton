import { describe, it, expect, afterAll } from "vitest";
import { db } from "@/server/db";
import { customerRepository } from "@/modules/crm/repository";

describe("customerRepository tenant isolation", () => {
  const createdCompanyIds: string[] = [];

  afterAll(async () => {
    await db.company.deleteMany({ where: { id: { in: createdCompanyIds } } });
  });

  it("does not return a customer that belongs to a different company", async () => {
    const companyA = await db.company.create({
      data: { name: "CRM Isolation Co A", slug: `crm-isolation-a-${Date.now()}` },
    });
    const companyB = await db.company.create({
      data: { name: "CRM Isolation Co B", slug: `crm-isolation-b-${Date.now()}` },
    });
    createdCompanyIds.push(companyA.id, companyB.id);

    const customerA = await customerRepository.create(companyA.id, {
      name: "Isolation Customer",
      type: "ORGANIZATION",
    });

    const result = await customerRepository.getById(companyB.id, customerA.id);
    expect(result).toBeNull();

    const sameCompanyResult = await customerRepository.getById(companyA.id, customerA.id);
    expect(sameCompanyResult?.id).toBe(customerA.id);
  });
});
