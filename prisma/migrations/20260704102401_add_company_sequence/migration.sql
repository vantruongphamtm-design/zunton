-- CreateTable
CREATE TABLE "company_sequences" (
    "companyId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "company_sequences_pkey" PRIMARY KEY ("companyId","key")
);

-- AddForeignKey
ALTER TABLE "company_sequences" ADD CONSTRAINT "company_sequences_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill sequence counters from any codes that already exist, so an
-- existing self-hosted install upgrading to this migration doesn't have
-- its counters restart from 0 and immediately collide with a code already
-- in use (e.g. a company that already has SO-0001 on disk).
INSERT INTO "company_sequences" ("companyId", "key", "value")
SELECT "companyId", 'sales_order', MAX(CAST(substring("code" from '\d+$') AS INTEGER))
FROM "sales_orders"
GROUP BY "companyId"
ON CONFLICT ("companyId", "key") DO UPDATE SET "value" = EXCLUDED."value";

INSERT INTO "company_sequences" ("companyId", "key", "value")
SELECT "companyId", 'invoice_sales', MAX(CAST(substring("code" from '\d+$') AS INTEGER))
FROM "invoices"
WHERE "type" = 'SALES'
GROUP BY "companyId"
ON CONFLICT ("companyId", "key") DO UPDATE SET "value" = EXCLUDED."value";

INSERT INTO "company_sequences" ("companyId", "key", "value")
SELECT "companyId", 'invoice_purchase', MAX(CAST(substring("code" from '\d+$') AS INTEGER))
FROM "invoices"
WHERE "type" = 'PURCHASE'
GROUP BY "companyId"
ON CONFLICT ("companyId", "key") DO UPDATE SET "value" = EXCLUDED."value";
