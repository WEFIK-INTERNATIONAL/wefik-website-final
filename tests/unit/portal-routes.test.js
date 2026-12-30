import { describe, it, expect, vi, beforeEach } from "vitest";

// A small in-memory stand-in for the Supabase service-role client.
const db = {};
function reset() {
  db.attempts = [];
  db.audits = [];
  db.profiles = {};
  db.authUsers = {};
  db.updates = [];
  db.signIn = { error: null, user: { id: "u1", email: "ravi@wefik.in" } };
  db.signedOut = 0;
  db.actor = { id: "admin-1", role: "super_admin", status: "active" };
}

function builder(table) {
  const q = { table, op: "select", filters: {}, row: null };
  const chain = {
    select() {
      return chain;
    },
    eq(col, val) {
      q.filters[col] = val;
      return chain;
    },
    gte() {
      return chain;
    },
    lt() {
      return chain;
    },
    order() {
      return chain;
    },
    limit() {
      return chain;
    },
    insert(row) {
      q.op = "insert";
      q.row = row;
      return chain;
    },
    update(row) {
      q.op = "update";
      q.row = row;
      return chain;
    },
    delete() {
      q.op = "delete";
      return chain;
    },
    maybeSingle() {
      q.single = true;
      return chain;
    },
    single() {
      q.single = true;
      return chain;
    },
    then(resolve) {
      resolve(run(q));
    },
  };
  return chain;
}

function run(q) {
  if (q.table === "login_attempts") {
    if (q.op === "insert") {
      db.attempts.push({ ...q.row, created_at: new Date().toISOString() });
      return { error: null };
    }
    if (q.op === "delete") return { error: null };
    let rows = db.attempts;
    if (q.filters.email) rows = rows.filter((r) => r.email === q.filters.email);
    if (q.filters.ip) rows = rows.filter((r) => r.ip === q.filters.ip);
    if (q.filters.success === false) rows = rows.filter((r) => !r.success);
    return { data: [...rows].reverse(), error: null };
  }
  if (q.table === "activity_log") {
    db.audits.push(q.row);
    return { error: null };
  }
  if (q.table === "profiles") {
    if (q.op === "insert") {
      db.profiles[q.row.id] = q.row;
      return { error: null };
    }
    if (q.op === "update") {
      db.updates.push({ id: q.filters.id, ...q.row });
      Object.assign(db.profiles[q.filters.id] || {}, q.row);
      return { error: null };
    }
    return { data: db.profiles[q.filters.id] || null, error: null };
  }
  return { data: null, error: null };
}

const adminClient = {
  from: (t) => builder(t),
  auth: {
    admin: {
      createUser: async ({ email }) => {
        if (Object.values(db.authUsers).includes(email))
          return { error: { message: "already registered" } };
        const id = `new-${Object.keys(db.authUsers).length + 1}`;
        db.authUsers[id] = email;
        return { data: { user: { id, email } }, error: null };
      },
      updateUserById: async (id, attrs) => {
        db.updates.push({ id, auth: attrs });
        return { error: null };
      },
      deleteUser: async () => ({ error: null }),
    },
  },
};

vi.mock("@/lib/supabase-admin", () => ({
  getSupabaseAdmin: () => adminClient,
}));
vi.mock("@/lib/auth/server", () => ({
  isPortalEnabled: () => true,
  createServerSupabaseClient: async () => ({
    auth: {
      signInWithPassword: async () =>
        db.signIn.error
          ? { data: {}, error: db.signIn.error }
          : { data: { user: db.signIn.user }, error: null },
      signOut: async () => {
        db.signedOut++;
      },
    },
  }),
  requireServerPermission: async () => ({
    authorized: true,
    user: { id: db.actor.id },
    profile: db.actor,
  }),
}));

const login = (await import("@/app/api/portal/login/route")).POST;
const accounts = await import("@/app/api/admin/accounts/route");

const req = (url, method, body, origin = "https://portal.wefik.in") =>
  new Request(`https://portal.wefik.in${url}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      host: "portal.wefik.in",
      "x-real-ip": "1.2.3.4",
      ...(origin ? { origin } : {}),
    },
    body: JSON.stringify(body),
  });

beforeEach(reset);

describe("POST /api/portal/login", () => {
  it("rejects requests from another site", async () => {
    const res = await login(
      req(
        "/api/portal/login",
        "POST",
        { email: "a@wefik.in", password: "x" },
        "https://evil.example"
      )
    );
    expect(res.status).toBe(403);
  });

  it("signs in an active account and records the success", async () => {
    db.profiles.u1 = { id: "u1", status: "active", must_change_password: true };
    const res = await login(
      req("/api/portal/login", "POST", {
        email: "Ravi@wefik.in",
        password: "right-password",
      })
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, mustChangePassword: true });
    expect(db.attempts).toMatchObject([
      { email: "ravi@wefik.in", ip: "1.2.3.4", success: true },
    ]);
    expect(db.audits.at(-1).action).toBe("auth.sign_in");
  });

  it("gives the same answer for a wrong password and a suspended account", async () => {
    db.signIn.error = { message: "Invalid login credentials" };
    const wrong = await login(
      req("/api/portal/login", "POST", {
        email: "ravi@wefik.in",
        password: "nope",
      })
    );
    db.signIn.error = null;
    db.profiles.u1 = { id: "u1", status: "suspended" };
    const suspended = await login(
      req("/api/portal/login", "POST", {
        email: "ravi@wefik.in",
        password: "right",
      })
    );
    expect(wrong.status).toBe(401);
    expect(suspended.status).toBe(401);
    expect((await wrong.json()).error).toBe((await suspended.json()).error);
    expect(db.signedOut).toBe(1);
  });

  it("rejects a signed-in user with no WEFIK profile", async () => {
    const res = await login(
      req("/api/portal/login", "POST", {
        email: "ravi@wefik.in",
        password: "right",
      })
    );
    expect(res.status).toBe(401);
  });

  it("locks the account after five wrong passwords", async () => {
    db.signIn.error = { message: "Invalid login credentials" };
    for (let i = 0; i < 5; i++) {
      const r = await login(
        req("/api/portal/login", "POST", {
          email: "ravi@wefik.in",
          password: `guess${i}`,
        })
      );
      expect(r.status).toBe(401);
    }
    // Even the right password is refused while locked.
    db.signIn.error = null;
    db.profiles.u1 = { id: "u1", status: "active" };
    const res = await login(
      req("/api/portal/login", "POST", {
        email: "ravi@wefik.in",
        password: "right",
      })
    );
    expect(res.status).toBe(429);
    expect(Number(res.headers.get("Retry-After"))).toBeGreaterThan(0);
  });
});

describe("/api/admin/accounts", () => {
  it("creates a @wefik.in account with a temporary password", async () => {
    const res = await accounts.POST(
      req("/api/admin/accounts", "POST", {
        fullName: "Ravi Kumar",
        email: "ravi@wefik.in",
        role: "employee",
      })
    );
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.tempPassword).toMatch(/^\w{4}-\w{4}-\w{4}-\w{4}$/);
    expect(body.user).toMatchObject({
      email: "ravi@wefik.in",
      role: "employee",
      must_change_password: true,
      status: "active",
    });
    expect(db.audits[0].action).toBe("people.account_create");
  });

  it("refuses other email domains and a second super admin", async () => {
    const gmail = await accounts.POST(
      req("/api/admin/accounts", "POST", {
        fullName: "Ravi",
        email: "ravi@gmail.com",
        role: "employee",
      })
    );
    expect(gmail.status).toBe(400);
    const sa = await accounts.POST(
      req("/api/admin/accounts", "POST", {
        fullName: "Ravi",
        email: "ravi@wefik.in",
        role: "super_admin",
      })
    );
    expect(sa.status).toBe(403);
  });

  it("does not let an admin create admins or reset passwords", async () => {
    db.actor = { id: "admin-2", role: "admin", status: "active" };
    const create = await accounts.POST(
      req("/api/admin/accounts", "POST", {
        fullName: "Ravi",
        email: "ravi@wefik.in",
        role: "admin",
      })
    );
    expect(create.status).toBe(403);
    db.profiles.t1 = {
      id: "t1",
      email: "t@wefik.in",
      role: "employee",
      status: "active",
    };
    const reset = await accounts.PATCH(
      req("/api/admin/accounts", "PATCH", {
        targetUserId: "t1",
        action: "reset_password",
        reason: "Forgot password",
      })
    );
    expect(reset.status).toBe(403);
  });

  it("lets the super admin reset a password and forces a change", async () => {
    db.profiles.t1 = {
      id: "t1",
      email: "t@wefik.in",
      role: "employee",
      status: "active",
    };
    const res = await accounts.PATCH(
      req("/api/admin/accounts", "PATCH", {
        targetUserId: "t1",
        action: "reset_password",
        reason: "Forgot password",
      })
    );
    expect(res.status).toBe(200);
    expect((await res.json()).tempPassword).toBeTruthy();
    expect(db.profiles.t1.must_change_password).toBe(true);
  });

  it("suspends with a ban, and never suspends the super admin account", async () => {
    db.profiles.t1 = {
      id: "t1",
      email: "t@wefik.in",
      role: "employee",
      status: "active",
    };
    db.profiles.sa = {
      id: "sa",
      email: "info@wefik.in",
      role: "super_admin",
      status: "active",
    };
    const ok = await accounts.PATCH(
      req("/api/admin/accounts", "PATCH", {
        targetUserId: "t1",
        action: "suspend",
        reason: "Left the company",
      })
    );
    expect(ok.status).toBe(200);
    expect(db.profiles.t1.status).toBe("suspended");
    expect(db.updates.some((u) => u.id === "t1" && u.auth?.ban_duration)).toBe(
      true
    );
    const no = await accounts.PATCH(
      req("/api/admin/accounts", "PATCH", {
        targetUserId: "sa",
        action: "suspend",
        reason: "Test",
      })
    );
    expect(no.status).toBe(403);
  });
});
