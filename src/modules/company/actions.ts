"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/server/auth";
import {
  registerUser,
  createCompanyForCurrentUser,
  switchActiveCompany,
  inviteMember,
  removeMember,
  acceptInvite,
} from "@/modules/company/service";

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

export async function registerAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = formData.get("email");
  const password = formData.get("password");

  try {
    await registerUser({
      name: formData.get("name"),
      email,
      password,
    });
  } catch (error) {
    return toErrorState(error);
  }

  try {
    await signIn("credentials", { email, password, redirectTo: "/select-company" });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Account created, but automatic sign-in failed. Please log in." };
    }
    throw error;
  }
}

export async function loginAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/select-company",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid email or password." };
    }
    throw error;
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}

export async function createCompanyAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await createCompanyForCurrentUser({ name: formData.get("name") });
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/dashboard");
}

export async function switchCompanyAction(formData: FormData) {
  const companyId = String(formData.get("companyId"));
  await switchActiveCompany(companyId);
  redirect("/dashboard");
}

export async function inviteMemberAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await inviteMember({
      email: formData.get("email"),
      role: formData.get("role"),
    });
  } catch (error) {
    return toErrorState(error);
  }
  return { error: undefined };
}

export async function removeMemberAction(
  memberId: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  try {
    await removeMember(memberId);
  } catch (error) {
    return toErrorState(error);
  }
  revalidatePath("/settings/members");
  return undefined;
}

export async function acceptInviteAction(token: string) {
  try {
    await acceptInvite(token);
  } catch (error) {
    return toErrorState(error);
  }
  redirect("/dashboard");
}
