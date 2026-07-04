import "server-only";
import { db } from "@/server/db";
import type { CompanyRole } from "@/generated/prisma/enums";

export const userRepository = {
  findByEmail(email: string) {
    return db.user.findUnique({ where: { email } });
  },
  create(data: { email: string; name: string; passwordHash: string }) {
    return db.user.create({ data });
  },
};

export const companyRepository = {
  create(data: { name: string; slug: string }) {
    return db.company.create({ data });
  },
  // Company creation/onboarding is the one place membership doesn't exist
  // yet, so lookups here are by the company's own id, not scoped by an
  // already-established companyId — every other module scopes by companyId.
  getById(id: string) {
    return db.company.findUnique({ where: { id } });
  },
  findBySlug(slug: string) {
    return db.company.findUnique({ where: { slug } });
  },
};

export const companyMemberRepository = {
  create(data: { companyId: string; userId: string; role: CompanyRole }) {
    return db.companyMember.create({ data });
  },
  findMembership(companyId: string, userId: string) {
    return db.companyMember.findUnique({
      where: { companyId_userId: { companyId, userId } },
    });
  },
  // Scoped by userId (the authenticated user looking up their own
  // memberships) rather than companyId — this is the one legitimate
  // cross-company read, used for the company switcher/select-company page.
  listForUser(userId: string) {
    return db.companyMember.findMany({
      where: { userId },
      include: { company: true },
      orderBy: { createdAt: "asc" },
    });
  },
  listForCompany(companyId: string) {
    return db.companyMember.findMany({
      where: { companyId },
      include: { user: true },
      orderBy: { createdAt: "asc" },
    });
  },
  countOwners(companyId: string) {
    return db.companyMember.count({ where: { companyId, role: "OWNER" } });
  },
  findById(companyId: string, memberId: string) {
    return db.companyMember.findFirst({ where: { id: memberId, companyId } });
  },
  remove(companyId: string, memberId: string) {
    return db.companyMember.deleteMany({ where: { id: memberId, companyId } });
  },
};

export const companyInviteRepository = {
  create(data: {
    companyId: string;
    email: string;
    role: CompanyRole;
    token: string;
    invitedById: string;
    expiresAt: Date;
  }) {
    return db.companyInvite.create({ data });
  },
  findByToken(token: string) {
    return db.companyInvite.findUnique({
      where: { token },
      include: { company: true },
    });
  },
  markAccepted(id: string) {
    return db.companyInvite.update({
      where: { id },
      data: { status: "ACCEPTED" },
    });
  },
  listPendingForCompany(companyId: string) {
    return db.companyInvite.findMany({
      where: { companyId, status: "PENDING" },
      orderBy: { createdAt: "desc" },
    });
  },
};
