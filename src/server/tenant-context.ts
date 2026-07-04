import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import { companyMemberRepository } from "@/modules/company/repository";
import type { CompanyRole } from "@/generated/prisma/enums";

export const ACTIVE_COMPANY_COOKIE = "active_company_id";

export class TenantContextError extends Error {}

export type TenantContext = {
  userId: string;
  companyId: string;
  role: CompanyRole;
};

/**
 * The single chokepoint for resolving "who is making this request, and for
 * which company". Every service function calls this first. The active
 * company id comes from a plain cookie (set by the company-switch/onboarding
 * server actions), but membership is always re-verified against the
 * database here — the cookie is only a hint, never trusted on its own.
 */
export async function getTenantContext(): Promise<TenantContext> {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const cookieStore = await cookies();
  const activeCompanyId = cookieStore.get(ACTIVE_COMPANY_COOKIE)?.value;
  if (!activeCompanyId) {
    redirect("/select-company");
  }

  const membership = await companyMemberRepository.findMembership(
    activeCompanyId,
    session.user.id,
  );
  if (!membership) {
    throw new TenantContextError(
      "No active membership for the selected company",
    );
  }

  return {
    userId: session.user.id,
    companyId: activeCompanyId,
    role: membership.role,
  };
}

/** For pages that only need to know if someone is logged in (no company yet). */
export async function getSessionUser() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  return session.user;
}
