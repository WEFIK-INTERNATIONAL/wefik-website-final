import { describe, it, expect, vi, beforeEach } from "vitest";

const s = {};
const reset = () =>
  Object.assign(s, {
    log: [],
    sent: [],
    pending: [],
    updates: [],
    attempts: [],
    resendError: null,
    profiles: [
      {
        id: "u1",
        email: "ravi@wefik.in",
        full_name: "Ravi <b>Kumar",
        role: "employee",
        status: "active",
      },
      {
        id: "u2",
        email: "old@wefik.in",
        full_name: "Old",
        role: "employee",
        status: "suspended",
      },
    ],
    otpUser: { id: "u1", email: "ravi@wefik.in" },
    verified: 0,
    signOut: [],
  });

const from = (table) => {
  const f = {};
  let op = "select";
  let row;
  const run = () => {
    if (table === "activity_log") {
      return {
        data: s.log.filter((r) =>
          Object.entries(f).every(([k, v]) => r[k] === v)
        ),
        error: null,
      };
    }
    if (table === "login_attempts") {
      if (op === "insert") s.attempts.push(row);
      return { error: null };
    }
    if (op === "update") {
      s.updates.push({ ...f, ...row });
      return { error: null };
    }
    const hit = s.profiles.find((r) =>
      Object.entries(f).every(([k, v]) => r[k] === v)
    );
    return { data: hit || null, error: null };
  };
  const q = {
    select: () => q,
    eq: (k, v) => ((f[k] = v), q),
    gte: () => q,
    lt: () => q,
    limit: () => q,
    maybeSingle: () => q,
    insert: (r) => ((op = "insert"), (row = r), q),
    update: (r) => ((op = "update"), (row = r), q),
    delete: () => ((op = "delete"), q),
    then: (ok) => ok(run()),
  };
  return q;
};
const admin = {
  from,
  auth: {
    admin: {
      generateLink: async () => ({
        data: { properties: { hashed_token: "tok+en/1" } },
        error: null,
      }),
      updateUserById: async (id, a) => (
        s.updates.push({ id, ...a }),
        { error: null }
      ),
    },
  },
};

vi.mock("next/server", async (load) => ({
  ...(await load()),
  after: (fn) => s.pending.push(fn),
}));
vi.mock("@/lib/supabase-admin", () => ({ getSupabaseAdmin: () => admin }));
vi.mock("@/lib/auth/server", () => ({ isPortalEnabled: () => true }));
vi.mock("@/lib/ai/ratelimit", () => ({
  checkRateLimit: async () => ({ success: true }),
}));
vi.mock("@/lib/resend", () => ({
  getResend: () => ({
    emails: {
      send: async (m) => (s.sent.push(m), { error: s.resendError }),
    },
  }),
}));
vi.mock("@/lib/activity/log", () => ({
  logActivity: async (e) =>
    s.log.push({ ...e, target_id: e.target.id, ip_address: "1.2.3.4" }),
}));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    auth: {
      verifyOtp: async () => (
        s.verified++,
        s.otpUser
          ? { data: { user: s.otpUser }, error: null }
          : { data: {}, error: { message: "expired" } }
      ),
      signOut: async (o) => s.signOut.push(o.scope),
    },
  }),
}));

const forgot = (await import("@/app/api/portal/forgot/route")).POST;
const save = (await import("@/app/api/portal/reset/route")).POST;
const call = (fn, body, origin = "https://www.wefik.in") =>
  fn(
    new Request("https://www.wefik.in/api/portal/x", {
      method: "POST",
      headers: { host: "www.wefik.in", "x-real-ip": "1.2.3.4", origin },
      body: JSON.stringify(body),
    })
  );
const ask = async (email) => {
  const res = await call(forgot, { email });
  for (const fn of s.pending.splice(0)) await fn();
  return res;
};

beforeEach(() => {
  reset();
  // The leaked-password check is offline: it allows the password.
  vi.stubGlobal("fetch", async () => new Response("", { status: 503 }));
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/portal/forgot", () => {
  it("emails an active account a link from info@wefik.in", async () => {
    expect((await ask(" Ravi@WEFIK.in ")).status).toBe(200);
    expect(s.sent).toHaveLength(1);
    const [m] = s.sent;
    expect(m).toMatchObject({
      from: "WEFIK <info@wefik.in>",
      to: "ravi@wefik.in",
    });
    expect(m.html).not.toContain("<b>");
    const url = new URL(m.text.match(/https:\S+/)[0]);
    // The code is after the #, so servers never see it.
    expect(url.origin + url.pathname + url.search).toBe(
      "https://portal.wefik.in/login/reset"
    );
    expect(Object.fromEntries(new URLSearchParams(url.hash.slice(1)))).toEqual({
      email: "ravi@wefik.in",
      token: "tok+en/1",
    });
    expect(s.log[0]).toMatchObject({ outcome: "success" });
    expect(JSON.stringify(s.log)).not.toContain("tok+en");
  });

  it("answers the same for unknown and suspended accounts, and sends nothing", async () => {
    const known = await (await ask("ravi@wefik.in")).json();
    s.sent = [];
    expect(await (await ask("nobody@wefik.in")).json()).toEqual(known);
    expect(await (await ask("old@wefik.in")).json()).toEqual(known);
    expect(s.sent).toHaveLength(0);
  });

  it("stops after three requests for one account", async () => {
    for (let i = 0; i < 5; i++) await ask("ravi@wefik.in");
    expect(s.sent).toHaveLength(3);
  });

  it("records a sending failure for the admin", async () => {
    s.resendError = { message: "domain is not verified" };
    expect((await ask("ravi@wefik.in")).status).toBe(200);
    expect(s.log[0]).toMatchObject({ outcome: "failed" });
  });

  it("refuses other sites", async () => {
    const res = await call(
      forgot,
      { email: "ravi@wefik.in" },
      "https://evil.example"
    );
    expect(res.status).toBe(403);
    expect(s.pending).toHaveLength(0);
  });
});

describe("POST /api/portal/reset", () => {
  const good = {
    email: "ravi@wefik.in",
    token: "tok",
    newPassword: "green tea at noon",
  };

  it("saves the password, signs out everywhere and clears the sign-in lock", async () => {
    expect((await call(save, good)).status).toBe(200);
    expect(s.updates).toEqual([
      { id: "u1", password: good.newPassword },
      { id: "u1", must_change_password: false },
    ]);
    expect(s.signOut).toEqual(["global"]);
    expect(s.attempts).toMatchObject([
      { email: "ravi@wefik.in", success: true },
    ]);
  });

  it("doesn't use up the link on a weak password", async () => {
    const res = await call(save, { ...good, newPassword: "short" });
    expect(res.status).toBe(400);
    expect(s.verified).toBe(0);
  });

  it.each([
    ["an expired link", () => (s.otpUser = null)],
    [
      "someone else's link",
      () => (s.otpUser = { id: "u2", email: "old@wefik.in" }),
    ],
    ["a suspended account", () => (s.profiles[0].status = "suspended")],
  ])("refuses %s", async (_, setUp) => {
    setUp();
    const res = await call(save, good);
    expect(res.status).toBe(400);
    expect((await res.json()).badLink).toBe(true);
    expect(s.updates).toHaveLength(0);
  });
});
