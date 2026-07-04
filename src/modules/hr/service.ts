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

export async function listEmployees() {
  const ctx = await getTenantContext();
  return employeeRepository.list(ctx.companyId);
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

export async function listAttendance() {
  const ctx = await getTenantContext();
  return attendanceRepository.list(ctx.companyId);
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
