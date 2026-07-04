import "server-only";
import { db } from "@/server/db";
import { getTenantContext } from "@/server/tenant-context";
import { can } from "@/server/rbac";
import {
  customerRepository,
  salesOrderRepository,
  contractRepository,
} from "@/modules/crm/repository";
import {
  createCustomerSchema,
  createSalesOrderSchema,
  createContractSchema,
} from "@/modules/crm/schema";

export async function listCustomers() {
  const ctx = await getTenantContext();
  return customerRepository.list(ctx.companyId);
}

export async function getCustomer(id: string) {
  const ctx = await getTenantContext();
  return customerRepository.getById(ctx.companyId, id);
}

export async function createCustomer(input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "crm:write")) throw new Error("Forbidden");

  const data = createCustomerSchema.parse(input);
  return customerRepository.create(ctx.companyId, {
    name: data.name,
    type: data.type,
    email: data.email || null,
    phone: data.phone || null,
    taxCode: data.taxCode || null,
    address: data.address || null,
    notes: data.notes || null,
  });
}

export async function listSalesOrders() {
  const ctx = await getTenantContext();
  return salesOrderRepository.list(ctx.companyId);
}

export async function getSalesOrder(id: string) {
  const ctx = await getTenantContext();
  return salesOrderRepository.getById(ctx.companyId, id);
}

export async function createSalesOrder(input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "crm:write")) throw new Error("Forbidden");

  const data = createSalesOrderSchema.parse(input);
  const totalAmount = data.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );

  return db.$transaction(async (tx) => {
    const count = await salesOrderRepository.countForCompany(tx, ctx.companyId);
    const code = `SO-${String(count + 1).padStart(4, "0")}`;

    return salesOrderRepository.create(tx, ctx.companyId, {
      customerId: data.customerId,
      code,
      totalAmount,
      items: data.items,
    });
  });
}

export async function listContracts() {
  const ctx = await getTenantContext();
  return contractRepository.list(ctx.companyId);
}

export async function getContract(id: string) {
  const ctx = await getTenantContext();
  return contractRepository.getById(ctx.companyId, id);
}

export async function createContract(input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "crm:write")) throw new Error("Forbidden");

  const data = createContractSchema.parse(input);
  return contractRepository.create(ctx.companyId, {
    customerId: data.customerId,
    title: data.title,
    value: data.value,
    startDate: data.startDate,
    endDate: data.endDate ?? null,
  });
}
