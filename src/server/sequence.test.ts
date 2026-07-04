import { describe, it, expect, afterAll } from "vitest";
import { db } from "@/server/db";
import { nextSequence } from "@/server/sequence";

describe("nextSequence", () => {
  const createdCompanyIds: string[] = [];

  afterAll(async () => {
    await db.company.deleteMany({ where: { id: { in: createdCompanyIds } } });
  });

  it("never returns the same number twice under concurrent calls", async () => {
    const company = await db.company.create({
      data: { name: "Sequence Test Co", slug: `sequence-test-${Date.now()}` },
    });
    createdCompanyIds.push(company.id);

    const CONCURRENCY = 4;
    const results = await Promise.all(
      Array.from({ length: CONCURRENCY }, () =>
        db.$transaction((tx) => nextSequence(tx, company.id, "sales_order")),
      ),
    );

    const unique = new Set(results);
    expect(unique.size).toBe(CONCURRENCY);
    expect(Math.max(...results)).toBe(CONCURRENCY);
  });

  it("keeps independent counters per key", async () => {
    const company = await db.company.create({
      data: { name: "Sequence Test Co 2", slug: `sequence-test-2-${Date.now()}` },
    });
    createdCompanyIds.push(company.id);

    const first = await db.$transaction((tx) =>
      nextSequence(tx, company.id, "invoice_sales"),
    );
    const second = await db.$transaction((tx) =>
      nextSequence(tx, company.id, "invoice_purchase"),
    );

    expect(first).toBe(1);
    expect(second).toBe(1);
  });
});
