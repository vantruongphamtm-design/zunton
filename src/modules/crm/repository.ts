import "server-only";
import { db } from "@/server/db";
import type { Prisma } from "@/generated/prisma/client";

export const customerRepository = {
  // Unpaginated — used for dropdowns (orders/contracts/invoices forms) and
  // the customer detail page's related-records lookups.
  list(companyId: string) {
    return db.customer.findMany({
      where: { companyId },
      orderBy: { name: "asc" },
    });
  },
  async listPage(companyId: string, skip: number, take: number) {
    const [items, total] = await Promise.all([
      db.customer.findMany({ where: { companyId }, orderBy: { name: "asc" }, skip, take }),
      db.customer.count({ where: { companyId } }),
    ]);
    return { items, total };
  },
  getById(companyId: string, id: string) {
    return db.customer.findFirst({ where: { id, companyId } });
  },
  create(companyId: string, data: Prisma.CustomerCreateWithoutCompanyInput) {
    return db.customer.create({ data: { ...data, companyId } });
  },
  update(
    companyId: string,
    id: string,
    data: Prisma.CustomerUpdateWithoutCompanyInput,
  ) {
    return db.customer.updateMany({ where: { id, companyId }, data });
  },
  delete(companyId: string, id: string) {
    return db.customer.deleteMany({ where: { id, companyId } });
  },
};

export const salesOrderRepository = {
  // Unpaginated — used by the customer detail page to filter a customer's
  // orders and by the dashboard for aggregate stats.
  list(companyId: string) {
    return db.salesOrder.findMany({
      where: { companyId },
      include: { customer: true },
      orderBy: { createdAt: "desc" },
    });
  },
  async listPage(companyId: string, skip: number, take: number) {
    const [items, total] = await Promise.all([
      db.salesOrder.findMany({
        where: { companyId },
        include: { customer: true },
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      db.salesOrder.count({ where: { companyId } }),
    ]);
    return { items, total };
  },
  getById(companyId: string, id: string) {
    return db.salesOrder.findFirst({
      where: { id, companyId },
      include: { customer: true, items: { include: { product: true } } },
    });
  },
  create(
    tx: Prisma.TransactionClient,
    companyId: string,
    data: {
      customerId: string;
      code: string;
      totalAmount: number;
      items: { productId: string; quantity: number; unitPrice: number }[];
    },
  ) {
    return tx.salesOrder.create({
      data: {
        companyId,
        customerId: data.customerId,
        code: data.code,
        totalAmount: data.totalAmount,
        items: { create: data.items },
      },
      include: { items: true },
    });
  },
  updateStatus(
    companyId: string,
    id: string,
    status: "DRAFT" | "CONFIRMED" | "FULFILLED" | "CANCELLED",
  ) {
    return db.salesOrder.updateMany({ where: { id, companyId }, data: { status } });
  },
};

export const contractRepository = {
  // Unpaginated — used by the customer detail page to filter a customer's
  // contracts.
  list(companyId: string) {
    return db.contract.findMany({
      where: { companyId },
      include: { customer: true },
      orderBy: { createdAt: "desc" },
    });
  },
  async listPage(companyId: string, skip: number, take: number) {
    const [items, total] = await Promise.all([
      db.contract.findMany({
        where: { companyId },
        include: { customer: true },
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      db.contract.count({ where: { companyId } }),
    ]);
    return { items, total };
  },
  getById(companyId: string, id: string) {
    return db.contract.findFirst({
      where: { id, companyId },
      include: { customer: true },
    });
  },
  create(
    companyId: string,
    data: Prisma.ContractUncheckedCreateWithoutCompanyInput,
  ) {
    return db.contract.create({ data: { ...data, companyId } });
  },
  update(
    companyId: string,
    id: string,
    data: Prisma.ContractUncheckedUpdateWithoutCompanyInput,
  ) {
    return db.contract.updateMany({ where: { id, companyId }, data });
  },
  delete(companyId: string, id: string) {
    return db.contract.deleteMany({ where: { id, companyId } });
  },
};
