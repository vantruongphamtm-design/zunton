import "server-only";
import { db } from "@/server/db";
import { getTenantContext } from "@/server/tenant-context";
import { can } from "@/server/rbac";
import { nextSequence } from "@/server/sequence";
import {
  invoiceRepository,
  transactionRepository,
  transactionCategoryRepository,
} from "@/modules/finance/repository";
import type { InvoiceStatus } from "@/generated/prisma/enums";
import { createInvoiceSchema, createTransactionSchema } from "@/modules/finance/schema";
import { DEFAULT_PAGE_SIZE, toPaginatedResult } from "@/lib/pagination";

export async function listInvoices() {
  const ctx = await getTenantContext();
  return invoiceRepository.list(ctx.companyId);
}

export async function listInvoicesPage(page: number) {
  const ctx = await getTenantContext();
  const skip = (page - 1) * DEFAULT_PAGE_SIZE;
  const { items, total } = await invoiceRepository.listPage(
    ctx.companyId,
    skip,
    DEFAULT_PAGE_SIZE,
  );
  return toPaginatedResult(items, total, page, DEFAULT_PAGE_SIZE);
}

export async function getInvoice(id: string) {
  const ctx = await getTenantContext();
  return invoiceRepository.getById(ctx.companyId, id);
}

export async function createInvoice(input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "finance:write")) throw new Error("Forbidden");

  const data = createInvoiceSchema.parse(input);
  if (data.type === "SALES" && !data.customerId) {
    throw new Error("Sales invoices require a customer.");
  }

  const totalAmount = data.lines.reduce(
    (sum, line) => sum + line.quantity * line.unitPrice,
    0,
  );

  return db.$transaction(async (tx) => {
    const seqKey = data.type === "SALES" ? "invoice_sales" : "invoice_purchase";
    const seq = await nextSequence(tx, ctx.companyId, seqKey);
    const prefix = data.type === "SALES" ? "INV" : "PINV";
    const code = `${prefix}-${String(seq).padStart(4, "0")}`;

    return invoiceRepository.create(tx, ctx.companyId, {
      type: data.type,
      customerId: data.type === "SALES" ? data.customerId || null : null,
      code,
      dueDate: data.dueDate ?? null,
      totalAmount,
      lines: data.lines,
    });
  });
}

export async function setInvoiceStatus(id: string, status: InvoiceStatus) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "finance:write")) throw new Error("Forbidden");

  const invoice = await invoiceRepository.getById(ctx.companyId, id);
  if (!invoice) throw new Error("Invoice not found.");

  return invoiceRepository.updateStatus(ctx.companyId, id, status);
}

export async function listTransactionsPage(page: number) {
  const ctx = await getTenantContext();
  const skip = (page - 1) * DEFAULT_PAGE_SIZE;
  const { items, total } = await transactionRepository.listPage(
    ctx.companyId,
    skip,
    DEFAULT_PAGE_SIZE,
  );
  return toPaginatedResult(items, total, page, DEFAULT_PAGE_SIZE);
}

export async function createTransaction(input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "finance:write")) throw new Error("Forbidden");

  const data = createTransactionSchema.parse(input);

  let categoryId: string | null = null;
  if (data.categoryName) {
    const category = await transactionCategoryRepository.findOrCreate(
      ctx.companyId,
      data.categoryName,
      data.type,
    );
    categoryId = category.id;
  }

  return transactionRepository.create(ctx.companyId, {
    type: data.type,
    amount: data.amount,
    categoryId,
    description: data.description || null,
    occurredAt: data.occurredAt ?? new Date(),
  });
}

export async function getTransaction(id: string) {
  const ctx = await getTenantContext();
  return transactionRepository.getById(ctx.companyId, id);
}

export async function updateTransaction(id: string, input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "finance:write")) throw new Error("Forbidden");

  const data = createTransactionSchema.parse(input);

  let categoryId: string | null = null;
  if (data.categoryName) {
    const category = await transactionCategoryRepository.findOrCreate(
      ctx.companyId,
      data.categoryName,
      data.type,
    );
    categoryId = category.id;
  }

  return transactionRepository.update(ctx.companyId, id, {
    type: data.type,
    amount: data.amount,
    categoryId,
    description: data.description || null,
    occurredAt: data.occurredAt ?? new Date(),
  });
}

export async function deleteTransaction(id: string) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "finance:write")) throw new Error("Forbidden");

  const result = await transactionRepository.delete(ctx.companyId, id);
  if (result.count === 0) throw new Error("Transaction not found.");
}

export async function getProfitAndLossReport() {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "finance:read")) throw new Error("Forbidden");

  const transactions = await transactionRepository.listForReport(ctx.companyId);

  const byMonth = new Map<string, { income: number; expense: number }>();
  for (const t of transactions) {
    const month = t.occurredAt.toISOString().slice(0, 7); // "YYYY-MM"
    const entry = byMonth.get(month) ?? { income: 0, expense: 0 };
    const amount = Number(t.amount);
    if (t.type === "INCOME") entry.income += amount;
    else entry.expense += amount;
    byMonth.set(month, entry);
  }

  return Array.from(byMonth.entries())
    .map(([month, { income, expense }]) => ({
      month,
      income,
      expense,
      net: income - expense,
    }))
    .sort((a, b) => b.month.localeCompare(a.month));
}
