import { describe, it, expect, vi, beforeEach } from "vitest";

const state = {
  actor: { id: "actor-1", role: "admin" },
  targetRole: "employee",
  updates: [],
  audits: [],
  blocked: false,
  logFails: false,
};

vi.mock("@/lib/activity/log", () => ({
  logActivity: async (e) => {
    if (state.logFails) return false;
    state.audits.push(e);
    return true;
  },
  cleanReason: (v) =>
    typeof v === "string" && v.trim().length >= 3 ? v.trim() : null,
}));

function makeSupabase() {
  return {
    from(table) {
      const query = {
        select() {
          return query;
        },
        limit() {
          return Promise.resolve({ data: [], error: null });
        },
        eq() {
          return query;
        },
        maybeSingle() {
          if (table !== "profiles") return { data: null, error: null };
          return Promise.resolve({
            data: state.targetRole
              ? { id: "target-1", role: state.targetRole }
              : null,
            error: null,
          });
        },
        insert(row) {
          state.audits.push(row);
          return Promise.resolve({ error: null });
        },
        update(values) {
          return {
            eq(_col, id) {
              if (!state.blocked) state.updates.push({ id, ...values });
              return {
                select: () =>
                  Promise.resolve({
                    data: state.blocked ? [] : [{ id }],
                    error: null,
                  }),
              };
            },
          };
        },
      };
      return query;
    },
  };
}

vi.mock("@/lib/auth/server", () => ({
  isPortalEnabled: () => true,
  requireServerPermission: async () => ({
    authorized: true,
    user: { id: state.actor.id },
    profile: { id: state.actor.id, role: state.actor.role, status: "active" },
  }),
  createServerSupabaseClient: async () => makeSupabase(),
}));

const { POST } = await import("@/app/api/admin/users/route");

function post(body) {
  return POST(
    new Request("http://localhost/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: "Team change agreed", ...body }),
    })
  );
}

describe("POST /api/admin/users", () => {
  beforeEach(() => {
    state.actor = { id: "actor-1", role: "admin" };
    state.targetRole = "employee";
    state.updates = [];
    state.audits = [];
    state.blocked = false;
    state.logFails = false;
  });

  it("lets an admin change another member's role and writes an audit row", async () => {
    const res = await post({ targetUserId: "target-1", newRole: "manager" });
    expect(res.status).toBe(200);
    expect(state.updates).toEqual([{ id: "target-1", role: "manager" }]);
    expect(state.audits).toHaveLength(1);
    expect(state.audits[0]).toMatchObject({
      action: "people.role_change",
      reason: "Team change agreed",
      details: { before: "employee", after: "manager" },
    });
  });

  it("requires a reason", async () => {
    const res = await post({
      targetUserId: "target-1",
      newRole: "manager",
      reason: "",
    });
    expect(res.status).toBe(400);
    expect(state.updates).toHaveLength(0);
  });

  it("doesn't change the role when the change can't be recorded", async () => {
    state.logFails = true;
    const res = await post({ targetUserId: "target-1", newRole: "manager" });
    expect(res.status).toBe(503);
    expect(state.updates).toHaveLength(0);
  });

  it("rejects unknown roles", async () => {
    const res = await post({ targetUserId: "target-1", newRole: "owner" });
    expect(res.status).toBe(400);
    expect(state.updates).toHaveLength(0);
  });

  it("stops an admin from granting super_admin", async () => {
    const res = await post({
      targetUserId: "target-1",
      newRole: "super_admin",
    });
    expect(res.status).toBe(403);
    expect(state.updates).toHaveLength(0);
  });

  it("stops an admin from changing a super_admin", async () => {
    state.targetRole = "super_admin";
    const res = await post({ targetUserId: "target-1", newRole: "viewer" });
    expect(res.status).toBe(403);
    expect(state.updates).toHaveLength(0);
  });

  it("keeps super_admin for the info@wefik.in account only", async () => {
    state.actor = { id: "actor-1", role: "super_admin" };
    const res = await post({
      targetUserId: "target-1",
      newRole: "super_admin",
    });
    expect(res.status).toBe(403);
    expect(state.updates).toHaveLength(0);
  });

  it("stops an admin from granting admin", async () => {
    const res = await post({ targetUserId: "target-1", newRole: "admin" });
    expect(res.status).toBe(403);
    expect(state.updates).toHaveLength(0);
  });

  it("lets the super admin make someone an admin", async () => {
    state.actor = { id: "actor-1", role: "super_admin" };
    const res = await post({ targetUserId: "target-1", newRole: "admin" });
    expect(res.status).toBe(200);
  });

  it("forbids changing your own role", async () => {
    const res = await post({ targetUserId: "actor-1", newRole: "viewer" });
    expect(res.status).toBe(403);
  });

  it("returns 404 for an unknown member", async () => {
    state.targetRole = null;
    const res = await post({ targetUserId: "target-1", newRole: "viewer" });
    expect(res.status).toBe(404);
  });

  it("does not report success when the database blocks the update", async () => {
    state.blocked = true;
    const res = await post({ targetUserId: "target-1", newRole: "manager" });
    expect(res.status).toBe(500);
  });
});
