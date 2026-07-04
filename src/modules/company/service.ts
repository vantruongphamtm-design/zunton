import "server-only";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import {
  userRepository,
  companyRepository,
  companyMemberRepository,
  companyInviteRepository,
} from "@/modules/company/repository";
import {
  registerSchema,
  createCompanySchema,
  inviteMemberSchema,
} from "@/modules/company/schema";
import { getTenantContext, getSessionUser, ACTIVE_COMPANY_COOKIE } from "@/server/tenant-context";
import { can } from "@/server/rbac";

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "") || "company"
  );
}

async function uniqueSlug(name: string) {
  const base = slugify(name);
  let slug = base;
  let attempt = 0;
  while (await companyRepository.findBySlug(slug)) {
    attempt += 1;
    slug = `${base}-${randomBytes(3).toString("hex")}`;
    if (attempt > 10) break;
  }
  return slug;
}

export async function registerUser(input: unknown) {
  const data = registerSchema.parse(input);

  const existing = await userRepository.findByEmail(data.email);
  if (existing) {
    throw new Error("An account with this email already exists.");
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  return userRepository.create({
    email: data.email,
    name: data.name,
    passwordHash,
  });
}

export async function createCompanyForCurrentUser(input: unknown) {
  const user = await getSessionUser();
  const data = createCompanySchema.parse(input);
  const slug = await uniqueSlug(data.name);

  const company = await companyRepository.create({ name: data.name, slug });
  await companyMemberRepository.create({
    companyId: company.id,
    userId: user.id,
    role: "OWNER",
  });

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_COMPANY_COOKIE, company.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  return company;
}

export async function listMyMemberships() {
  const user = await getSessionUser();
  return companyMemberRepository.listForUser(user.id);
}

export async function switchActiveCompany(companyId: string) {
  const user = await getSessionUser();
  const membership = await companyMemberRepository.findMembership(
    companyId,
    user.id,
  );
  if (!membership) {
    throw new Error("You are not a member of that company.");
  }

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_COMPANY_COOKIE, companyId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

export async function listMembers() {
  const ctx = await getTenantContext();
  return companyMemberRepository.listForCompany(ctx.companyId);
}

export async function inviteMember(input: unknown) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "settings:members")) {
    throw new Error("Forbidden");
  }

  const data = inviteMemberSchema.parse(input);
  const token = randomBytes(32).toString("hex");

  return companyInviteRepository.create({
    companyId: ctx.companyId,
    email: data.email,
    role: data.role,
    token,
    invitedById: ctx.userId,
    expiresAt: new Date(Date.now() + INVITE_TTL_MS),
  });
}

export async function listPendingInvites() {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "settings:members")) {
    throw new Error("Forbidden");
  }
  return companyInviteRepository.listPendingForCompany(ctx.companyId);
}

export async function removeMember(memberId: string) {
  const ctx = await getTenantContext();
  if (!can(ctx.role, "settings:members")) {
    throw new Error("Forbidden");
  }

  const member = await companyMemberRepository.findById(ctx.companyId, memberId);
  if (!member) throw new Error("Member not found.");

  if (member.role === "OWNER") {
    const ownerCount = await companyMemberRepository.countOwners(ctx.companyId);
    if (ownerCount <= 1) {
      throw new Error("Cannot remove the last owner of a company.");
    }
  }

  await companyMemberRepository.remove(ctx.companyId, memberId);
}

export async function getInviteByToken(token: string) {
  return companyInviteRepository.findByToken(token);
}

export async function acceptInvite(token: string) {
  const user = await getSessionUser();
  const invite = await companyInviteRepository.findByToken(token);

  if (!invite || invite.status !== "PENDING" || invite.expiresAt < new Date()) {
    throw new Error("This invite is invalid or has expired.");
  }
  if (invite.email.toLowerCase() !== user.email?.toLowerCase()) {
    throw new Error("This invite was sent to a different email address.");
  }

  const existingMembership = await companyMemberRepository.findMembership(
    invite.companyId,
    user.id,
  );
  if (!existingMembership) {
    await companyMemberRepository.create({
      companyId: invite.companyId,
      userId: user.id,
      role: invite.role,
    });
  }
  await companyInviteRepository.markAccepted(invite.id);

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_COMPANY_COOKIE, invite.companyId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  return invite;
}
