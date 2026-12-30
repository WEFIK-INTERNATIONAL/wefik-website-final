import { describe, it, expect } from "vitest";
import {
  levelFor,
  levelForRow,
  maskRow,
  canGrant,
  canRevoke,
} from "@/lib/activity/access";
import { ROLES as R } from "@/lib/auth/rbac";

const sa = { id: "sa", role: R.SUPER_ADMIN };
const ad = { id: "ad", role: R.ADMIN };
const ad2 = { id: "ad2", role: R.ADMIN };
const hr = { id: "hr", role: R.HR };
const emp = { id: "emp", role: R.EMPLOYEE };
const intern = { id: "in", role: R.INTERN };
const grant = (o) => ({
  viewer_id: "hr",
  scope_type: "role",
  scope_value: R.EMPLOYEE,
  level: "standard",
  ...o,
});

describe("who sees whose activity", () => {
  it("everyone sees their own, in full", () => {
    for (const p of [sa, ad, hr, emp, intern])
      expect(levelFor(p, p)).toBe("full");
  });
  it("the super admin sees everyone", () => {
    for (const t of [ad, ad2, hr, emp, intern, { id: null }])
      expect(levelFor(sa, t)).toBe("full");
  });
  it("admins see non-admin staff, never other admins or the super admin by default", () => {
    for (const t of [hr, emp, intern]) expect(levelFor(ad, t)).toBe("full");
    expect(levelFor(ad, ad2)).toBe("none");
    expect(levelFor(ad, sa)).toBe("none");
  });
  it("HR and others see nobody else without a grant", () => {
    expect(levelFor(hr, emp)).toBe("none");
    expect(levelFor(emp, intern)).toBe("none");
    expect(levelFor(hr, { id: null })).toBe("none");
  });
  it("a grant gives exactly its scope and level", () => {
    const g = [grant()];
    expect(levelFor(hr, emp, g)).toBe("standard");
    expect(levelFor(hr, intern, g)).toBe("none");
    expect(
      levelFor(hr, { id: "x", role: R.INTERN }, [
        grant({ scope_type: "user", scope_value: "x", level: "summary" }),
      ])
    ).toBe("summary");
  });
  it("ignores revoked, expired and other people's grants", () => {
    const now = new Date("2027-01-10T00:00:00Z");
    expect(levelFor(hr, emp, [grant({ revoked_at: "2027-01-01" })], now)).toBe(
      "none"
    );
    expect(
      levelFor(hr, emp, [grant({ expires_at: "2027-01-05T00:00:00Z" })], now)
    ).toBe("none");
    expect(levelFor(hr, emp, [grant({ viewer_id: "someone-else" })], now)).toBe(
      "none"
    );
    expect(
      levelFor(hr, emp, [grant({ expires_at: "2027-02-01T00:00:00Z" })], now)
    ).toBe("standard");
  });
  it("an admin with a super-admin grant can see another admin", () => {
    const g = [
      {
        viewer_id: "ad",
        scope_type: "user",
        scope_value: "ad2",
        level: "summary",
      },
    ];
    expect(levelFor(ad, ad2, g)).toBe("summary");
  });
  it("protects activity of people who are admins now or were admins then", () => {
    // an employee later promoted to admin: past rows become protected from other admins
    expect(
      levelForRow(ad, { actor_id: "p", actor_role: R.EMPLOYEE }, { p: R.ADMIN })
    ).toBe("none");
    // a former admin, now an employee: their admin-era rows stay protected
    expect(
      levelForRow(ad, { actor_id: "q", actor_role: R.ADMIN }, { q: R.EMPLOYEE })
    ).toBe("none");
    expect(
      levelForRow(
        ad,
        { actor_id: "r", actor_role: R.EMPLOYEE },
        { r: R.EMPLOYEE }
      )
    ).toBe("full");
  });
});

describe("how much is shown", () => {
  const row = {
    id: 1,
    occurred_at: "t",
    actor_id: "emp",
    actor_name: "A",
    actor_role: "employee",
    action: "x",
    category: "c",
    summary: "s",
    outcome: "success",
    target_id: "t1",
    reason: "why",
    reason_source: "user",
    details: { a: 1 },
    ip_address: "1.2.3.4",
    user_agent: "ua",
    hash: "h",
  };
  it("summary hides targets, reasons and details", () => {
    const m = maskRow(row, "summary");
    expect(m.summary).toBe("s");
    expect(m.reason).toBeUndefined();
    expect(m.details).toBeUndefined();
  });
  it("standard adds target and reason, not IP or details", () => {
    const m = maskRow(row, "standard");
    expect(m.reason).toBe("why");
    expect(m.ip_address).toBeUndefined();
  });
  it("full shows everything", () => {
    expect(maskRow(row, "full")).toMatchObject({
      details: { a: 1 },
      ip_address: "1.2.3.4",
      hash: "h",
    });
    expect(maskRow(row, "none")).toBeNull();
  });
});

describe("granting access", () => {
  it("admins grant over staff; only the super admin over admins", () => {
    expect(
      canGrant(ad, hr, { type: "role", value: R.EMPLOYEE }, "standard").ok
    ).toBe(true);
    expect(
      canGrant(ad, hr, { type: "role", value: R.ADMIN }, "summary").error
    ).toMatch(/super admin/);
    expect(
      canGrant(ad, hr, { type: "user", value: "ad2", role: R.ADMIN }, "summary")
        .error
    ).toMatch(/super admin/);
    expect(
      canGrant(sa, hr, { type: "user", value: "ad2", role: R.ADMIN }, "summary")
        .ok
    ).toBe(true);
  });
  it("refuses self-grants, non-admin granters and bad levels", () => {
    expect(
      canGrant(ad, ad, { type: "role", value: R.EMPLOYEE }, "full").error
    ).toBeTruthy();
    expect(
      canGrant(hr, emp, { type: "role", value: R.INTERN }, "full").error
    ).toBeTruthy();
    expect(
      canGrant(ad, hr, { type: "role", value: R.EMPLOYEE }, "everything").error
    ).toBeTruthy();
    expect(
      canGrant(ad, hr, { type: "role", value: "boss" }, "full").error
    ).toBeTruthy();
  });
  it("only the super admin revokes grants over admins", () => {
    const g = { scope_type: "role", scope_value: R.ADMIN };
    expect(canRevoke(ad, g)).toBe(false);
    expect(canRevoke(sa, g)).toBe(true);
    expect(canRevoke(ad, { scope_type: "role", scope_value: R.INTERN })).toBe(
      true
    );
    expect(canRevoke(hr, { scope_type: "role", scope_value: R.INTERN })).toBe(
      false
    );
  });
});
