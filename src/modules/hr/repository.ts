import "server-only";
import { db } from "@/server/db";
import type { Prisma } from "@/generated/prisma/client";

export const employeeRepository = {
  list(companyId: string) {
    return db.employee.findMany({
      where: { companyId },
      orderBy: { fullName: "asc" },
    });
  },
  getById(companyId: string, id: string) {
    return db.employee.findFirst({ where: { id, companyId } });
  },
  findByCode(companyId: string, employeeCode: string) {
    return db.employee.findFirst({ where: { companyId, employeeCode } });
  },
  create(
    companyId: string,
    data: Prisma.EmployeeCreateWithoutCompanyInput,
  ) {
    return db.employee.create({ data: { ...data, companyId } });
  },
  update(
    companyId: string,
    id: string,
    data: Prisma.EmployeeUpdateWithoutCompanyInput,
  ) {
    return db.employee.updateMany({ where: { id, companyId }, data });
  },
};

export const attendanceRepository = {
  list(companyId: string) {
    return db.attendance.findMany({
      where: { companyId },
      include: { employee: true },
      orderBy: { date: "desc" },
    });
  },
  upsert(
    companyId: string,
    data: {
      employeeId: string;
      date: Date;
      status: "PRESENT" | "ABSENT" | "LEAVE" | "HALF_DAY";
      notes: string | null;
    },
  ) {
    return db.attendance.upsert({
      where: {
        employeeId_date: { employeeId: data.employeeId, date: data.date },
      },
      update: { status: data.status, notes: data.notes },
      create: { ...data, companyId },
    });
  },
};

export const payrollRepository = {
  list(companyId: string) {
    return db.payroll.findMany({
      where: { companyId },
      include: { employee: true },
      orderBy: { createdAt: "desc" },
    });
  },
  create(
    companyId: string,
    data: {
      employeeId: string;
      periodStart: Date;
      periodEnd: Date;
      baseSalary: number;
      bonus: number;
      deductions: number;
      netPay: number;
    },
  ) {
    return db.payroll.create({ data: { ...data, companyId } });
  },
  getById(companyId: string, id: string) {
    return db.payroll.findFirst({ where: { id, companyId } });
  },
  markPaid(companyId: string, id: string) {
    return db.payroll.updateMany({
      where: { id, companyId },
      data: { status: "PAID", paidAt: new Date() },
    });
  },
  delete(companyId: string, id: string) {
    return db.payroll.deleteMany({ where: { id, companyId } });
  },
};
