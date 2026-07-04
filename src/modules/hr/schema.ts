import { z } from "zod";

export const createEmployeeSchema = z.object({
  employeeCode: z.string().min(1, "Required"),
  fullName: z.string().min(1, "Required"),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  position: z.string().optional(),
  department: z.string().optional(),
  baseSalary: z.coerce.number().nonnegative(),
  hireDate: z.coerce.date(),
  status: z.enum(["ACTIVE", "ON_LEAVE", "TERMINATED"]).optional(),
});

export const recordAttendanceSchema = z.object({
  employeeId: z.string().min(1, "Required"),
  date: z.coerce.date(),
  status: z.enum(["PRESENT", "ABSENT", "LEAVE", "HALF_DAY"]),
  notes: z.string().optional(),
});

export const createPayrollSchema = z.object({
  employeeId: z.string().min(1, "Required"),
  periodStart: z.coerce.date(),
  periodEnd: z.coerce.date(),
  bonus: z.coerce.number().nonnegative().default(0),
  deductions: z.coerce.number().nonnegative().default(0),
});
