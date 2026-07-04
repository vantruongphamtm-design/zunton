import "server-only";
import { db } from "@/server/db";
import { getTenantContext } from "@/server/tenant-context";
import { can } from "@/server/rbac";
import { nextSequence } from "@/server/sequence";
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
import { DEFAULT_PAGE_SIZE, toPaginatedResult } from "@/lib/pagination";

export async function listCustomers() {
  const ctx = await getTenantContext();
  return customerRepository.list(ctx.companyId);
}

export async function listCustomersPage(page: number) {
  const ctx = await getTenantContext();
  const skip = (page - 1) * DEFAULT_PAGE_SIZE;
  const { items, total } = await customerRepository.listPage(
    ctx.companyId,
    skip,
    DEFAULT_PAGE_SIZE,
  );
  return toPaginatedResult(items, total, page, DEFAULT_PAGE_SIZE);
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

export async function updateCustomer(id: string, input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "crm:write")) throw new Error("Forbidden");

  const data = createCustomerSchema.parse(input);
  return customerRepository.update(ctx.companyId, id, {
    name: data.name,
    type: data.type,
    email: data.email || null,
    phone: data.phone || null,
    taxCode: data.taxCode || null,
    address: data.address || null,
    notes: data.notes || null,
  });
}

export async function deleteCustomer(id: string) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "crm:write")) throw new Error("Forbidden");

  try {
    const result = await customerRepository.delete(ctx.companyId, id);
    if (result.count === 0) throw new Error("Customer not found.");
  } catch (error) {
    if ((error as { code?: string }).code === "P2003") {
      throw new Error(
        "Cannot delete a customer with existing orders, contracts, or invoices.",
      );
    }
    throw error;
  }
}

export async function listSalesOrders() {
  const ctx = await getTenantContext();
  return salesOrderRepository.list(ctx.companyId);
}

export async function listSalesOrdersPage(page: number) {
  const ctx = await getTenantContext();
  const skip = (page - 1) * DEFAULT_PAGE_SIZE;
  const { items, total } = await salesOrderRepository.listPage(
    ctx.companyId,
    skip,
    DEFAULT_PAGE_SIZE,
  );
  return toPaginatedResult(items, total, page, DEFAULT_PAGE_SIZE);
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
    const seq = await nextSequence(tx, ctx.companyId, "sales_order");
    const code = `SO-${String(seq).padStart(4, "0")}`;

    return salesOrderRepository.create(tx, ctx.companyId, {
      customerId: data.customerId,
      code,
      totalAmount,
      items: data.items,
    });
  });
}

export async function cancelSalesOrder(id: string) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "crm:write")) throw new Error("Forbidden");

  const order = await salesOrderRepository.getById(ctx.companyId, id);
  if (!order) throw new Error("Sales order not found.");
  if (order.status === "FULFILLED") {
    throw new Error("A fulfilled order cannot be cancelled.");
  }

  return salesOrderRepository.updateStatus(ctx.companyId, id, "CANCELLED");
}

export async function listContracts() {
  const ctx = await getTenantContext();
  return contractRepository.list(ctx.companyId);
}

export async function listContractsPage(page: number) {
  const ctx = await getTenantContext();
  const skip = (page - 1) * DEFAULT_PAGE_SIZE;
  const { items, total } = await contractRepository.listPage(
    ctx.companyId,
    skip,
    DEFAULT_PAGE_SIZE,
  );
  return toPaginatedResult(items, total, page, DEFAULT_PAGE_SIZE);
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

export async function updateContract(id: string, input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "crm:write")) throw new Error("Forbidden");

  const data = createContractSchema.parse(input);
  return contractRepository.update(ctx.companyId, id, {
    customerId: data.customerId,
    title: data.title,
    status: data.status,
    value: data.value,
    startDate: data.startDate,
    endDate: data.endDate ?? null,
  });
}

export async function deleteContract(id: string) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "crm:write")) throw new Error("Forbidden");

  const result = await contractRepository.delete(ctx.companyId, id);
  if (result.count === 0) throw new Error("Contract not found.");
}
