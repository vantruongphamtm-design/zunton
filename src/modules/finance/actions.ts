"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import type { InvoiceStatus } from "@/generated/prisma/enums";
import {
  createInvoice,
  setInvoiceStatus,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from "@/modules/finance/service";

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

export async function createInvoiceAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const linesRaw = formData.get("linesJson");
    const lines = typeof linesRaw === "string" ? JSON.parse(linesRaw) : [];
    await createInvoice({
      type: formData.get("type"),
      customerId: formData.get("customerId"),
      dueDate: formData.get("dueDate") || null,
      lines,
    });
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/finance/invoices");
}

export async function setInvoiceStatusAction(
  id: string,
  status: InvoiceStatus,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  try {
    await setInvoiceStatus(id, status);
  } catch (error) {
    return toErrorState(error);
  }
  revalidatePath(`/finance/invoices/${id}`);
  revalidatePath("/finance/invoices");
  return undefined;
}

export async function createTransactionAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await createTransaction({
      type: formData.get("type"),
      amount: formData.get("amount"),
      categoryName: formData.get("categoryName") ?? undefined,
      description: formData.get("description") ?? undefined,
      occurredAt: formData.get("occurredAt") || undefined,
    });
  } catch (error) {
    return toErrorState(error);
  }
  revalidatePath("/finance/transactions");
  return undefined;
}

export async function updateTransactionAction(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await updateTransaction(id, {
      type: formData.get("type"),
      amount: formData.get("amount"),
      categoryName: formData.get("categoryName") ?? undefined,
      description: formData.get("description") ?? undefined,
      occurredAt: formData.get("occurredAt") || undefined,
    });
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/finance/transactions");
}

export async function deleteTransactionAction(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  try {
    await deleteTransaction(id);
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/finance/transactions");
}
