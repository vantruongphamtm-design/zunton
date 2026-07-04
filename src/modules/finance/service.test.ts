import { describe, it, expect, afterAll, vi } from "vitest";
import { db } from "@/server/db";
import { createInvoice } from "@/modules/finance/service";
import { getTenantContext } from "@/server/tenant-context";

vi.mock("@/server/tenant-context", () => ({
  getTenantContext: vi.fn(),
}));

const mockedGetTenantContext = vi.mocked(getTenantContext);

describe("createInvoice", () => {
  const createdCompanyIds: string[] = [];

  afterAll(async () => {
    await db.company.deleteMany({ where: { id: { in: createdCompanyIds } } });
  });

  it("computes totalAmount as the sum of quantity * unitPrice across all lines", async () => {
    const company = await db.company.create({
      data: { name: "Invoice Total Co", slug: `invoice-total-${Date.now()}` },
    });
    createdCompanyIds.push(company.id);

    mockedGetTenantContext.mockResolvedValue({
      userId: "test-user",
      companyId: company.id,
      role: "OWNER",
    });

    const invoice = await createInvoice({
      type: "PURCHASE",
      lines: [
        { description: "Line A", quantity: 4, unitPrice: 12.5 },
        { description: "Line B", quantity: 1, unitPrice: 30 },
      ],
    });

    // 4 * 12.5 + 1 * 30 = 50 + 30 = 80
    expect(Number(invoice.totalAmount)).toBe(80);
  });

  it("rejects STAFF role, which lacks finance:write", async () => {
    const company = await db.company.create({
      data: { name: "Invoice RBAC Co", slug: `invoice-rbac-${Date.now()}` },
    });
    createdCompanyIds.push(company.id);

    mockedGetTenantContext.mockResolvedValue({
      userId: "test-user",
      companyId: company.id,
      role: "STAFF",
    });

    await expect(
      createInvoice({
        type: "PURCHASE",
        lines: [{ description: "Line A", quantity: 1, unitPrice: 10 }],
      }),
    ).rejects.toThrow("Forbidden");
  });
});
