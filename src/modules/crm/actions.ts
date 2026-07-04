"use server";

import { redirect } from "next/navigation";
import { ZodError } from "zod";
import {
  createCustomer,
  createSalesOrder,
  createContract,
} from "@/modules/crm/service";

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

export async function createCustomerAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await createCustomer({
      name: formData.get("name"),
      type: formData.get("type"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      taxCode: formData.get("taxCode"),
      address: formData.get("address"),
      notes: formData.get("notes") ?? undefined,
    });
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/crm/customers");
}

export async function createSalesOrderAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const itemsRaw = formData.get("itemsJson");
    const items = typeof itemsRaw === "string" ? JSON.parse(itemsRaw) : [];
    await createSalesOrder({
      customerId: formData.get("customerId"),
      items,
    });
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/crm/orders");
}

export async function createContractAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await createContract({
      customerId: formData.get("customerId"),
      title: formData.get("title"),
      value: formData.get("value"),
      startDate: formData.get("startDate"),
      endDate: formData.get("endDate") || null,
    });
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/crm/contracts");
}
