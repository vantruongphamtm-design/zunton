"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import {
  createCustomer,
  updateCustomer,
  deleteCustomer,
  createSalesOrder,
  cancelSalesOrder,
  createContract,
  updateContract,
  deleteContract,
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

export async function updateCustomerAction(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await updateCustomer(id, {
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

export async function deleteCustomerAction(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  try {
    await deleteCustomer(id);
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/crm/customers");
}

export async function cancelSalesOrderAction(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  try {
    await cancelSalesOrder(id);
  } catch (error) {
    return toErrorState(error);
  }
  revalidatePath(`/crm/orders/${id}`);
  revalidatePath("/crm/orders");
  return undefined;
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

export async function updateContractAction(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await updateContract(id, {
      customerId: formData.get("customerId"),
      title: formData.get("title"),
      status: formData.get("status"),
      value: formData.get("value"),
      startDate: formData.get("startDate"),
      endDate: formData.get("endDate") || null,
    });
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/crm/contracts");
}

export async function deleteContractAction(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  try {
    await deleteContract(id);
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/crm/contracts");
}
