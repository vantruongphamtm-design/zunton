import "server-only";
import { getTenantContext } from "@/server/tenant-context";
import { can } from "@/server/rbac";
import {
  employeeRepository,
  attendanceRepository,
  payrollRepository,
} from "@/modules/hr/repository";
import {
  createEmployeeSchema,
  recordAttendanceSchema,
  createPayrollSchema,
} from "@/modules/hr/schema";
import { DEFAULT_PAGE_SIZE, toPaginatedResult } from "@/lib/pagination";

export async function listEmployees() {
  const ctx = await getTenantContext();
  return employeeRepository.list(ctx.companyId);
}

export async function listEmployeesPage(page: number) {
  const ctx = await getTenantContext();
  const skip = (page - 1) * DEFAULT_PAGE_SIZE;
  const { items, total } = await employeeRepository.listPage(
    ctx.companyId,
    skip,
    DEFAULT_PAGE_SIZE,
  );
  return toPaginatedResult(items, total, page, DEFAULT_PAGE_SIZE);
}

export async function getEmployee(id: string) {
  const ctx = await getTenantContext();
  return employeeRepository.getById(ctx.companyId, id);
}

export async function createEmployee(input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "hr:write")) throw new Error("Forbidden");

  const data = createEmployeeSchema.parse(input);

  const existing = await employeeRepository.findByCode(
    ctx.companyId,
    data.employeeCode,
  );
  if (existing) {
    throw new Error("An employee with this code already exists.");
  }

  return employeeRepository.create(ctx.companyId, {
    employeeCode: data.employeeCode,
    fullName: data.fullName,
    email: data.email || null,
    phone: data.phone || null,
    position: data.position || null,
    department: data.department || null,
    baseSalary: data.baseSalary,
    hireDate: data.hireDate,
  });
}

export async function updateEmployee(id: string, input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "hr:write")) throw new Error("Forbidden");

  const data = createEmployeeSchema.parse(input);

  const existing = await employeeRepository.findByCode(ctx.companyId, data.employeeCode);
  if (existing && existing.id !== id) {
    throw new Error("An employee with this code already exists.");
  }

  return employeeRepository.update(ctx.companyId, id, {
    employeeCode: data.employeeCode,
    fullName: data.fullName,
    email: data.email || null,
    phone: data.phone || null,
    position: data.position || null,
    department: data.department || null,
    baseSalary: data.baseSalary,
    hireDate: data.hireDate,
    status: data.status,
  });
}

export async function listAttendance() {
  const ctx = await getTenantContext();
  return attendanceRepository.list(ctx.companyId);
}

export async function listAttendancePage(page: number) {
  const ctx = await getTenantContext();
  const skip = (page - 1) * DEFAULT_PAGE_SIZE;
  const { items, total } = await attendanceRepository.listPage(
    ctx.companyId,
    skip,
    DEFAULT_PAGE_SIZE,
  );
  return toPaginatedResult(items, total, page, DEFAULT_PAGE_SIZE);
}

export async function recordAttendance(input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "hr:write")) throw new Error("Forbidden");

  const data = recordAttendanceSchema.parse(input);
  const employee = await employeeRepository.getById(ctx.companyId, data.employeeId);
  if (!employee) throw new Error("Employee not found.");

  return attendanceRepository.upsert(ctx.companyId, {
    employeeId: data.employeeId,
    date: data.date,
    status: data.status,
    notes: data.notes || null,
  });
}

export async function listPayrolls() {
  const ctx = await getTenantContext();
  return payrollRepository.list(ctx.companyId);
}

export async function listPayrollsPage(page: number) {
  const ctx = await getTenantContext();
  const skip = (page - 1) * DEFAULT_PAGE_SIZE;
  const { items, total } = await payrollRepository.listPage(
    ctx.companyId,
    skip,
    DEFAULT_PAGE_SIZE,
  );
  return toPaginatedResult(items, total, page, DEFAULT_PAGE_SIZE);
}

export async function createPayroll(input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "hr:payroll")) throw new Error("Forbidden");

  const data = createPayrollSchema.parse(input);
  const employee = await employeeRepository.getById(ctx.companyId, data.employeeId);
  if (!employee) throw new Error("Employee not found.");

  const baseSalary = Number(employee.baseSalary);
  const netPay = baseSalary + data.bonus - data.deductions;

  return payrollRepository.create(ctx.companyId, {
    employeeId: data.employeeId,
    periodStart: data.periodStart,
    periodEnd: data.periodEnd,
    baseSalary,
    bonus: data.bonus,
    deductions: data.deductions,
    netPay,
  });
}

export async function markPayrollPaid(id: string) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "hr:payroll")) throw new Error("Forbidden");

  const result = await payrollRepository.markPaid(ctx.companyId, id);
  if (result.count === 0) throw new Error("Payroll record not found.");
}

export async function deletePayroll(id: string) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "hr:payroll")) throw new Error("Forbidden");

  const payroll = await payrollRepository.getById(ctx.companyId, id);
  if (!payroll) throw new Error("Payroll record not found.");
  if (payroll.status !== "DRAFT") {
    throw new Error("Only draft payroll records can be deleted.");
  }

  await payrollRepository.delete(ctx.companyId, id);
}
