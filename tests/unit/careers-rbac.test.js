import { describe, it, expect } from "vitest";
import { hasPermission, PERMISSIONS, ROLES } from "@/lib/auth/rbac";

describe("careers access", () => {
  it("lets HR, admins and the super admin review and manage applicants", () => {
    for (const r of [ROLES.HR, ROLES.ADMIN, ROLES.SUPER_ADMIN]) {
      expect(hasPermission(r, PERMISSIONS.CAREERS_READ)).toBe(true);
      expect(hasPermission(r, PERMISSIONS.CAREERS_MANAGE)).toBe(true);
    }
  });
  it("lets managers view only, and keeps everyone else out", () => {
    expect(hasPermission(ROLES.MANAGER, PERMISSIONS.CAREERS_READ)).toBe(true);
    expect(hasPermission(ROLES.MANAGER, PERMISSIONS.CAREERS_MANAGE)).toBe(
      false
    );
    for (const r of [ROLES.EMPLOYEE, ROLES.INTERN, ROLES.VIEWER]) {
      expect(hasPermission(r, PERMISSIONS.CAREERS_READ)).toBe(false);
    }
  });
});
