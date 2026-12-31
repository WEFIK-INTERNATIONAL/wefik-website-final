import { describe, it, expect, vi, beforeEach } from "vitest";

const s = {};
vi.mock("@/lib/ai/ratelimit", () => ({
  checkRateLimit: async () => ({ success: true }),
}));
vi.mock("@/lib/activity/log", () => ({
  logActivity: async (e) => s.log.push(e.action),
}));
vi.mock("@/lib/documents/store", () => ({
  issueDocument: async (d) => {
    const row = {
      id: `d${s.docs.length}`,
      number: `WFK-CRS-26-0000${s.docs.length + 1}`,
      code: "K7M4QX",
      status: "valid",
      cancelled_by: null,
      holder_name: d.holder,
      request_key: d.requestKey,
      doc: d,
    };
    s.docs.push(row);
    return row;
  },
  changeDocument: async (id, _from, v) =>
    Object.assign(
      s.docs.find((d) => d.id === id),
      v
    ),
}));
vi.mock("@/lib/supabase-admin", () => ({
  getSupabaseAdmin: () => ({
    from: (table) => {
      let key;
      const q = {
        select: () => q,
        eq: (_c, v) => ((key = v), q),
        maybeSingle: async () => ({
          data:
            table === "app_secrets"
              ? { value: "the-library-key-value" }
              : (s.docs.find((d) => d.request_key === key) ?? null),
          error: null,
        }),
      };
      return q;
    },
  }),
}));

const certificate = (await import("@/app/api/learning/certificate/route")).POST;
const libraryKey = (await import("@/app/api/learning/library-key/route")).POST;
const post = async (fn, body) => {
  const res = await fn(
    new Request("https://www.wefik.in/x", {
      method: "POST",
      body: JSON.stringify(body),
    })
  );
  return [res.status, await res.json()];
};
const CODE = "WFK-7K3M-Q9TD";
const good = {
  valid: true,
  employeeName: "Asha Roy",
  courseTitle: "Cyber Safety for Everyone",
  orgName: "Wefik",
  completedAt: "2026-12-31T20:00:00.000Z",
};

beforeEach(() => {
  Object.assign(s, { docs: [], log: [], lms: good, asked: [] });
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", async (url) => {
    s.asked.push(String(url));
    return Response.json({ data: s.lms });
  });
});

describe("course certificates from the LMS", () => {
  it("gives one number per certificate, dated in India", async () => {
    expect(await post(certificate, { code: CODE })).toEqual([
      200,
      { number: "WFK-CRS-26-00001", code: "K7M4QX" },
    ]);
    expect(s.docs[0].doc).toMatchObject({
      type: "CRS",
      holder: "Asha Roy",
      issuedOn: "2027-01-01",
    });
    expect((await post(certificate, { code: CODE }))[1].number).toBe(
      "WFK-CRS-26-00001"
    );
    expect(s.docs).toHaveLength(1);
    expect(s.asked[0]).toBe(
      `https://lms.wefik.in/api/v1/learning/verify/${CODE}`
    );
  });

  it("refuses what the LMS does not confirm, and other companies", async () => {
    s.lms = { valid: false };
    expect((await post(certificate, { code: CODE }))[0]).toBe(404);
    s.lms = { ...good, orgName: "Not Wefik Ltd" };
    expect((await post(certificate, { code: CODE }))[0]).toBe(404);
    expect((await post(certificate, { code: "../../x" }))[0]).toBe(400);
    expect(s.docs).toHaveLength(0);
  });

  it("cancels a withdrawn certificate and gives a new number when restored", async () => {
    await post(certificate, { code: CODE });
    s.lms = { valid: false, revoked: true };
    expect(await post(certificate, { code: CODE })).toEqual([
      200,
      { cancelled: true },
    ]);
    expect(s.docs[0].status).toBe("cancelled");
    s.lms = good;
    expect((await post(certificate, { code: CODE }))[1].number).toBe(
      "WFK-CRS-26-00002"
    );
  });

  it("respects a cancellation made by a person in the portal", async () => {
    await post(certificate, { code: CODE });
    Object.assign(s.docs[0], { status: "cancelled", cancelled_by: "admin" });
    expect((await post(certificate, { code: CODE }))[1]).toEqual({
      cancelled: true,
    });
    expect(s.docs).toHaveLength(1);
  });
});

describe("the key to the course library", () => {
  const word = "a".repeat(64);
  it("is given only when the LMS confirms its own word", async () => {
    s.lms = { confirmed: false };
    expect((await post(libraryKey, { word }))[0]).toBe(403);
    s.lms = { confirmed: true };
    expect(await post(libraryKey, { word })).toEqual([
      200,
      { key: "the-library-key-value" },
    ]);
    expect((await post(libraryKey, { word: "short" }))[0]).toBe(400);
  });
});
