import { describe, it, expect, afterAll, vi } from "vitest";
import { db } from "@/server/db";
import { createSalesOrder } from "@/modules/crm/service";
import { getTenantContext } from "@/server/tenant-context";

vi.mock("@/server/tenant-context", () => ({
  getTenantContext: vi.fn(),
}));

const mockedGetTenantContext = vi.mocked(getTenantContext);

describe("createSalesOrder", () => {
  const createdCompanyIds: string[] = [];

  afterAll(async () => {
    await db.company.deleteMany({ where: { id: { in: createdCompanyIds } } });
  });

  it("computes totalAmount as the sum of quantity * unitPrice across all line items", async () => {
    const company = await db.company.create({
      data: { name: "Order Total Co", slug: `order-total-${Date.now()}` },
    });
    createdCompanyIds.push(company.id);

    const customer = await db.customer.create({
      data: { companyId: company.id, name: "Order Total Customer", type: "ORGANIZATION" },
    });
    const productA = await db.product.create({
      data: {
        companyId: company.id,
        sku: `SKU-A-${Date.now()}`,
        name: "Product A",
        unitPrice: 10,
        unitCost: 5,
      },
    });
    const productB = await db.product.create({
      data: {
        companyId: company.id,
        sku: `SKU-B-${Date.now()}`,
        name: "Product B",
        unitPrice: 25.5,
        unitCost: 12,
      },
    });

    mockedGetTenantContext.mockResolvedValue({
      userId: "test-user",
      companyId: company.id,
      role: "OWNER",
    });

    const order = await createSalesOrder({
      customerId: customer.id,
      items: [
        { productId: productA.id, quantity: 3, unitPrice: 10 },
        { productId: productB.id, quantity: 2, unitPrice: 25.5 },
      ],
    });

    // 3 * 10 + 2 * 25.5 = 30 + 51 = 81
    expect(Number(order.totalAmount)).toBe(81);
  });
});
