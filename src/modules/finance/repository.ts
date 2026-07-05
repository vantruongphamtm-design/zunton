import "server-only";
import { db } from "@/server/db";
import { nextSequence } from "@/server/sequence";
import type { Prisma } from "@/generated/prisma/client";

export const invoiceRepository = {
  // Unpaginated — used by the dashboard to aggregate the open-invoices
  // total across all invoices.
  list(companyId: string) {
    return db.invoice.findMany({
      where: { companyId },
      include: { customer: true },
      orderBy: { createdAt: "desc" },
    });
  },
  async listPage(companyId: string, skip: number, take: number) {
    const [items, total] = await Promise.all([
      db.invoice.findMany({
        where: { companyId },
        include: { customer: true },
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      db.invoice.count({ where: { companyId } }),
    ]);
    return { items, total };
  },
  getById(companyId: string, id: string) {
    return db.invoice.findFirst({
      where: { id, companyId },
      include: { customer: true, lines: true },
    });
  },
  create(
    tx: Prisma.TransactionClient,
    companyId: string,
    data: {
      type: "SALES" | "PURCHASE";
      customerId: string | null;
      code: string;
      dueDate: Date | null;
      totalAmount: number;
      lines: { description: string; quantity: number; unitPrice: number }[];
    },
  ) {
    return tx.invoice.create({
      data: {
        companyId,
        type: data.type,
        customerId: data.customerId,
        code: data.code,
        dueDate: data.dueDate,
        totalAmount: data.totalAmount,
        lines: { create: data.lines },
      },
      include: { lines: true },
    });
  },
  // Wraps the INV-####/PINV-#### code generation and the invoice insert in
  // one transaction so the service layer never needs to import
  // `@/server/db` itself — see CONTRIBUTING.md's "only repository files
  // touch the database" rule.
  createWithSequence(
    companyId: string,
    data: {
      type: "SALES" | "PURCHASE";
      customerId: string | null;
      dueDate: Date | null;
      totalAmount: number;
      lines: { description: string; quantity: number; unitPrice: number }[];
    },
  ) {
    return db.$transaction(async (tx) => {
      const seqKey = data.type === "SALES" ? "invoice_sales" : "invoice_purchase";
      const seq = await nextSequence(tx, companyId, seqKey);
      const prefix = data.type === "SALES" ? "INV" : "PINV";
      const code = `${prefix}-${String(seq).padStart(4, "0")}`;
      return this.create(tx, companyId, { ...data, code });
    });
  },
  updateStatus(
    companyId: string,
    id: string,
    status: "DRAFT" | "SENT" | "PAID" | "OVERDUE" | "CANCELLED",
  ) {
    return db.invoice.updateMany({ where: { id, companyId }, data: { status } });
  },
  updateDueDate(companyId: string, id: string, dueDate: Date | null) {
    return db.invoice.updateMany({ where: { id, companyId }, data: { dueDate } });
  },
};

export const transactionCategoryRepository = {
  findOrCreate(
    companyId: string,
    name: string,
    type: "INCOME" | "EXPENSE",
  ) {
    return db.transactionCategory.upsert({
      where: { companyId_name_type: { companyId, name, type } },
      update: {},
      create: { companyId, name, type },
    });
  },
};

export const transactionRepository = {
  async listPage(companyId: string, skip: number, take: number) {
    const [items, total] = await Promise.all([
      db.transaction.findMany({
        where: { companyId },
        include: { category: true, invoice: true },
        orderBy: { occurredAt: "desc" },
        skip,
        take,
      }),
      db.transaction.count({ where: { companyId } }),
    ]);
    return { items, total };
  },
  create(
    companyId: string,
    data: {
      type: "INCOME" | "EXPENSE";
      amount: number;
      categoryId: string | null;
      description: string | null;
      occurredAt: Date;
    },
  ) {
    return db.transaction.create({ data: { ...data, companyId } });
  },
  update(
    companyId: string,
    id: string,
    data: {
      type: "INCOME" | "EXPENSE";
      amount: number;
      categoryId: string | null;
      description: string | null;
      occurredAt: Date;
    },
  ) {
    return db.transaction.updateMany({ where: { id, companyId }, data });
  },
  delete(companyId: string, id: string) {
    return db.transaction.deleteMany({ where: { id, companyId } });
  },
  getById(companyId: string, id: string) {
    return db.transaction.findFirst({
      where: { id, companyId },
      include: { category: true },
    });
  },
  // Aggregation for the P&L report — grouped by month + type in JS since
  // the date-truncation would otherwise need a raw query per-database-dialect.
  listForReport(companyId: string) {
    return db.transaction.findMany({
      where: { companyId },
      select: { type: true, amount: true, occurredAt: true },
    });
  },
};
