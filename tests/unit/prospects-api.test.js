import { describe, it, expect, vi, beforeEach } from "vitest";

const state = { authorized: true, rowId: "L-1", writes: [], audits: [] };
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/server", () => ({
  requireServerPermission: async () =>
    state.authorized
      ? {
          authorized: true,
          user: { id: "u1" },
          profile: { full_name: "Asha", email: "a@wefik.in", role: "intern" },
        }
      : { authorized: false, status: 403, error: "Access denied." },
}));
const HEAD = [
  "Lead ID",
  "Business Name",
  "Lead Status",
  "Human Review",
  "Reviewed By",
  "Reviewed Date",
  "Notes",
];
vi.mock("@/lib/prospects/data", async () => {
  const { parseLeads } = await import("@/lib/prospects/model");
  const { leads, headers } = parseLeads([
    [],
    HEAD,
    ["L-1", "Das Brothers", "New"],
  ]);
  return {
    clearSheetCache: async () => {},
    loadLeadSheet: async () => ({
      leads,
      headers,
      lists: {
        leadStatus: ["New", "Contacted"],
        humanReview: ["Pending", "Approved"],
        agents: [],
        dnd: [],
      },
    }),
    findLead: (ls, id) => ls.find((l) => l["Lead ID"] === id) ?? null,
  };
});
vi.mock("@/lib/prospects/sheets", () => ({
  isSheetConfigured: () => true,
  readRanges: async () => [[[state.rowId]]],
  writeCells: async (d) => state.writes.push(...d),
}));
vi.mock("@/lib/activity/log", () => ({
  logActivity: async (e) => (state.audits.push(e), true),
  cleanReason: (v) =>
    typeof v === "string" && v.trim().length >= 3 ? v.trim() : null,
}));

const { PATCH } = await import("@/app/api/portal/prospects/[id]/route");
const call = (changes) =>
  PATCH(
    new Request("https://portal.wefik.in/api/portal/prospects/L-1", {
      method: "PATCH",
      body: JSON.stringify({ changes }),
    }),
    {
      params: Promise.resolve({ id: "L-1" }),
    }
  );

describe("PATCH /api/portal/prospects/[id]", () => {
  beforeEach(() =>
    Object.assign(state, {
      authorized: true,
      rowId: "L-1",
      writes: [],
      audits: [],
    })
  );

  it("refuses people without edit access", async () => {
    state.authorized = false;
    expect((await call({ "Lead Status": "Contacted" })).status).toBe(403);
    expect(state.writes).toHaveLength(0);
  });

  it("writes only the changed cells of the lead's row, and audits", async () => {
    const res = await call({
      "Lead Status": "Contacted",
      "Human Review": "Approved",
    });
    expect(res.status).toBe(200);
    expect(state.writes.map((w) => w.range)).toEqual([
      "Leads!C3",
      "Leads!D3",
      "Leads!E3",
      "Leads!F3",
    ]);
    expect(state.writes[2].values).toEqual([["Asha"]]);
    expect(state.audits[0].action).toBe("prospects.update");
  });

  it("rejects values the sheet doesn't allow", async () => {
    expect((await call({ "Lead Status": "Hot" })).status).toBe(400);
    expect(state.writes).toHaveLength(0);
  });

  it("refuses when the row moved since it was read", async () => {
    state.rowId = "L-9";
    expect((await call({ "Lead Status": "Contacted" })).status).toBe(409);
    expect(state.writes).toHaveLength(0);
  });
});
