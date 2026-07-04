import { describe, it, expect } from "vitest";
import { can, type Permission } from "@/server/rbac";

const ALL_PERMISSIONS: Permission[] = [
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
  "settings:company",
];

describe("rbac.can", () => {
  it("grants OWNER every permission", () => {
    for (const permission of ALL_PERMISSIONS) {
      expect(can("OWNER", permission)).toBe(true);
    }
  });

  it("grants ADMIN everything except settings:company", () => {
    for (const permission of ALL_PERMISSIONS) {
      if (permission === "settings:company") {
        expect(can("ADMIN", permission)).toBe(false);
      } else {
        expect(can("ADMIN", permission)).toBe(true);
      }
    }
  });

  it("restricts STAFF to read access plus crm/inventory write", () => {
    expect(can("STAFF", "crm:read")).toBe(true);
    expect(can("STAFF", "crm:write")).toBe(true);
    expect(can("STAFF", "inventory:read")).toBe(true);
    expect(can("STAFF", "inventory:write")).toBe(true);
    expect(can("STAFF", "hr:read")).toBe(true);
    expect(can("STAFF", "finance:read")).toBe(true);
  });

  it("denies STAFF payroll, HR writes, finance writes, and settings", () => {
    expect(can("STAFF", "hr:write")).toBe(false);
    expect(can("STAFF", "hr:payroll")).toBe(false);
    expect(can("STAFF", "finance:write")).toBe(false);
    expect(can("STAFF", "settings:members")).toBe(false);
    expect(can("STAFF", "settings:company")).toBe(false);
  });
});
