"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import {
  createEmployee,
  updateEmployee,
  recordAttendance,
  createPayroll,
  markPayrollPaid,
  deletePayroll,
} from "@/modules/hr/service";

export type ActionState = { error?: string } | undefined;

function toErrorState(error: unknown): ActionState {
  if (error instanceof ZodError) {
    return { error: error.issues[0]?.message ?? "Invalid input." };
  }
  if (error instanceof Error) {
    return { error: error.message };
  }
  return { error: "Something went wrong." };
}

export async function createEmployeeAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await createEmployee({
      employeeCode: formData.get("employeeCode"),
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      position: formData.get("position"),
      department: formData.get("department"),
      baseSalary: formData.get("baseSalary"),
      hireDate: formData.get("hireDate"),
    });
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/hr/employees");
}

export async function updateEmployeeAction(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await updateEmployee(id, {
      employeeCode: formData.get("employeeCode"),
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      position: formData.get("position"),
      department: formData.get("department"),
      baseSalary: formData.get("baseSalary"),
      hireDate: formData.get("hireDate"),
      status: formData.get("status"),
    });
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/hr/employees");
}

export async function recordAttendanceAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await recordAttendance({
      employeeId: formData.get("employeeId"),
      date: formData.get("date"),
      status: formData.get("status"),
      notes: formData.get("notes") ?? undefined,
    });
  } catch (error) {
    return toErrorState(error);
  }
  revalidatePath("/hr/attendance");
  return undefined;
}

export async function createPayrollAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await createPayroll({
      employeeId: formData.get("employeeId"),
      periodStart: formData.get("periodStart"),
      periodEnd: formData.get("periodEnd"),
      bonus: formData.get("bonus"),
      deductions: formData.get("deductions"),
    });
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/hr/payroll");
}

export async function markPayrollPaidAction(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  try {
    await markPayrollPaid(id);
  } catch (error) {
    return toErrorState(error);
  }
  revalidatePath("/hr/payroll");
  return undefined;
}

export async function deletePayrollAction(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  try {
    await deletePayroll(id);
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/hr/payroll");
}
