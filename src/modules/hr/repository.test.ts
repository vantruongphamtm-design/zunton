import { describe, it, expect, afterAll } from "vitest";
import { db } from "@/server/db";
import { employeeRepository } from "@/modules/hr/repository";

describe("employeeRepository tenant isolation", () => {
  const createdCompanyIds: string[] = [];

  afterAll(async () => {
    await db.company.deleteMany({ where: { id: { in: createdCompanyIds } } });
  });

  it("does not return an employee that belongs to a different company", async () => {
    const companyA = await db.company.create({
      data: { name: "HR Isolation Co A", slug: `hr-isolation-a-${Date.now()}` },
    });
    const companyB = await db.company.create({
      data: { name: "HR Isolation Co B", slug: `hr-isolation-b-${Date.now()}` },
    });
    createdCompanyIds.push(companyA.id, companyB.id);

    const employeeA = await employeeRepository.create(companyA.id, {
      employeeCode: "EMP-001",
      fullName: "Isolation Employee",
      baseSalary: 1000,
      hireDate: new Date(),
    });

    const result = await employeeRepository.getById(companyB.id, employeeA.id);
    expect(result).toBeNull();

    const sameCompanyResult = await employeeRepository.getById(companyA.id, employeeA.id);
    expect(sameCompanyResult?.id).toBe(employeeA.id);
  });
});
