import { describe, it, expect } from "vitest";
import {
  hasPermission,
  canGrantPermission,
  PERMISSIONS as P,
  ROLES as R,
} from "@/lib/auth/rbac";

describe("Lead Sheet access", () => {
  it("lets every staff role view", () => {
    for (const r of Object.values(R))
      expect(hasPermission(r, P.PROSPECTS_VIEW), r).toBe(true);
  });
  it("gives editing to the super admin and admins by role only", () => {
    expect(hasPermission(R.SUPER_ADMIN, P.PROSPECTS_EDIT)).toBe(true);
    expect(hasPermission(R.ADMIN, P.PROSPECTS_EDIT)).toBe(true);
    for (const r of [R.MANAGER, R.HR, R.EMPLOYEE, R.INTERN, R.VIEWER])
      expect(hasPermission(r, P.PROSPECTS_EDIT), r).toBe(false);
  });
  it("applies a person's grant or removal, never against the super admin", () => {
    expect(hasPermission(R.INTERN, P.PROSPECTS_EDIT, [P.PROSPECTS_EDIT])).toBe(
      true
    );
    expect(
      hasPermission(R.ADMIN, P.PROSPECTS_EDIT, [], [P.PROSPECTS_EDIT])
    ).toBe(false);
    expect(
      hasPermission(R.SUPER_ADMIN, P.PROSPECTS_EDIT, [], [P.PROSPECTS_EDIT])
    ).toBe(true);
  });
  it("lets admins grant to staff, only the super admin change admins, nobody themselves", () => {
    expect(
      canGrantPermission("a", R.ADMIN, "b", R.INTERN, P.PROSPECTS_EDIT)
    ).toBe(true);
    expect(
      canGrantPermission("a", R.ADMIN, "b", R.ADMIN, P.PROSPECTS_EDIT)
    ).toBe(false);
    expect(
      canGrantPermission("a", R.SUPER_ADMIN, "b", R.ADMIN, P.PROSPECTS_EDIT)
    ).toBe(true);
    expect(
      canGrantPermission(
        "a",
        R.SUPER_ADMIN,
        "a",
        R.SUPER_ADMIN,
        P.PROSPECTS_EDIT
      )
    ).toBe(false);
    expect(
      canGrantPermission("a", R.MANAGER, "b", R.INTERN, P.PROSPECTS_EDIT)
    ).toBe(false);
    expect(canGrantPermission("a", R.ADMIN, "b", R.INTERN, P.USERS_ROLES)).toBe(
      false
    );
  });
});
