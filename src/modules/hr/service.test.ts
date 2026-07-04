import { describe, it, expect, afterAll, vi } from "vitest";
import { db } from "@/server/db";
import { createPayroll } from "@/modules/hr/service";
import { getTenantContext } from "@/server/tenant-context";

vi.mock("@/server/tenant-context", () => ({
  getTenantContext: vi.fn(),
}));

const mockedGetTenantContext = vi.mocked(getTenantContext);

describe("createPayroll", () => {
  const createdCompanyIds: string[] = [];

  afterAll(async () => {
    await db.company.deleteMany({ where: { id: { in: createdCompanyIds } } });
  });

  it("computes netPay as baseSalary + bonus - deductions", async () => {
    const company = await db.company.create({
      data: { name: "Payroll Co", slug: `payroll-co-${Date.now()}` },
    });
    createdCompanyIds.push(company.id);

    const employee = await db.employee.create({
      data: {
        companyId: company.id,
        employeeCode: `EMP-${Date.now()}`,
        fullName: "Test Employee",
        baseSalary: 2000,
        hireDate: new Date("2024-01-01"),
      },
    });

    mockedGetTenantContext.mockResolvedValue({
      userId: "test-user",
      companyId: company.id,
      role: "OWNER",
    });

    const payroll = await createPayroll({
      employeeId: employee.id,
      periodStart: new Date("2026-06-01"),
      periodEnd: new Date("2026-06-30"),
      bonus: 300,
      deductions: 150,
    });

    // 2000 + 300 - 150 = 2150
    expect(Number(payroll.netPay)).toBe(2150);
  });

  it("rejects STAFF role, which lacks hr:payroll", async () => {
    const company = await db.company.create({
      data: { name: "Payroll RBAC Co", slug: `payroll-rbac-${Date.now()}` },
    });
    createdCompanyIds.push(company.id);

    const employee = await db.employee.create({
      data: {
        companyId: company.id,
        employeeCode: `EMP-RBAC-${Date.now()}`,
        fullName: "Rbac Employee",
        baseSalary: 1000,
        hireDate: new Date("2024-01-01"),
      },
    });

    mockedGetTenantContext.mockResolvedValue({
      userId: "test-user",
      companyId: company.id,
      role: "STAFF",
    });

    await expect(
      createPayroll({
        employeeId: employee.id,
        periodStart: new Date("2026-06-01"),
        periodEnd: new Date("2026-06-30"),
        bonus: 0,
        deductions: 0,
      }),
    ).rejects.toThrow("Forbidden");
  });
});
