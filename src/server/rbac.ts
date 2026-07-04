import type { CompanyRole } from "@/generated/prisma/enums";

export type Permission =
  | "crm:read"
  | "crm:write"
  | "inventory:read"
  | "inventory:write"
  | "hr:read"
  | "hr:write"
  | "hr:payroll"
  | "finance:read"
  | "finance:write"
  | "settings:members"
  | "settings:company";

const ROLE_PERMISSIONS: Record<CompanyRole, Permission[] | "*"> = {
  OWNER: "*",
  ADMIN: [
    "crm:read",
    "crm:write",
    "inventory:read",
    "inventory:write",
    "hr:read",
    "hr:write",
    "hr:payroll",
    "finance:read",
    "finance:write",
    "settings:members",
  ],
  STAFF: [
    "crm:read",
    "crm:write",
    "inventory:read",
    "inventory:write",
    "hr:read",
    "finance:read",
  ],
};

export function can(role: CompanyRole, permission: Permission): boolean {
  const perms = ROLE_PERMISSIONS[role];
  return perms === "*" || perms.includes(permission);
}
