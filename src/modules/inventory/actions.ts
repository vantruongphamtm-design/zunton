"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import {
  createSupplier,
  updateSupplier,
  deleteSupplier,
  createProduct,
  updateProduct,
  setProductActive,
  createStockMovement,
} from "@/modules/inventory/service";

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

export async function createSupplierAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await createSupplier({
      name: formData.get("name"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      address: formData.get("address"),
    });
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/inventory/suppliers");
}

export async function updateSupplierAction(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await updateSupplier(id, {
      name: formData.get("name"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      address: formData.get("address"),
    });
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/inventory/suppliers");
}

export async function deleteSupplierAction(
  id: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  try {
    await deleteSupplier(id);
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/inventory/suppliers");
}

export async function createProductAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await createProduct({
      sku: formData.get("sku"),
      name: formData.get("name"),
      supplierId: formData.get("supplierId"),
      unitPrice: formData.get("unitPrice"),
      unitCost: formData.get("unitCost"),
      reorderLevel: formData.get("reorderLevel"),
    });
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/inventory/products");
}

export async function updateProductAction(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await updateProduct(id, {
      sku: formData.get("sku"),
      name: formData.get("name"),
      supplierId: formData.get("supplierId"),
      unitPrice: formData.get("unitPrice"),
      unitCost: formData.get("unitCost"),
      reorderLevel: formData.get("reorderLevel"),
    });
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/inventory/products");
}

export async function toggleProductActiveAction(
  id: string,
  isActive: boolean,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  try {
    await setProductActive(id, isActive);
  } catch (error) {
    return toErrorState(error);
  }
  revalidatePath("/inventory/products");
  revalidatePath(`/inventory/products/${id}`);
  return undefined;
}

export async function createStockMovementAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await createStockMovement({
      productId: formData.get("productId"),
      type: formData.get("type"),
      quantity: formData.get("quantity"),
      reason: formData.get("reason"),
    });
  } catch (error) {
    return toErrorState(error);
  }
  revalidatePath("/inventory/stock");
  revalidatePath("/inventory/products");
  return undefined;
}
