import "server-only";
import { db } from "@/server/db";
import type { Prisma } from "@/generated/prisma/client";

export const customerRepository = {
  list(companyId: string) {
    return db.customer.findMany({
      where: { companyId },
      orderBy: { name: "asc" },
    });
  },
  getById(companyId: string, id: string) {
    return db.customer.findFirst({ where: { id, companyId } });
  },
  create(companyId: string, data: Prisma.CustomerCreateWithoutCompanyInput) {
    return db.customer.create({ data: { ...data, companyId } });
  },
};

export const salesOrderRepository = {
  list(companyId: string) {
    return db.salesOrder.findMany({
      where: { companyId },
      include: { customer: true },
      orderBy: { createdAt: "desc" },
    });
  },
  getById(companyId: string, id: string) {
    return db.salesOrder.findFirst({
      where: { id, companyId },
      include: { customer: true, items: { include: { product: true } } },
    });
  },
  // Takes the transaction client explicitly when called from inside a
  // $transaction — using the top-level `db` client for a read while a
  // write transaction on the same table is open can block/deadlock on
  // some Postgres setups.
  countForCompany(client: Prisma.TransactionClient | typeof db, companyId: string) {
    return client.salesOrder.count({ where: { companyId } });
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
};

export const contractRepository = {
  list(companyId: string) {
    return db.contract.findMany({
      where: { companyId },
      include: { customer: true },
      orderBy: { createdAt: "desc" },
    });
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
};
