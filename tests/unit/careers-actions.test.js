import { describe, it, expect, vi, beforeEach } from "vitest";

const st = {};
vi.mock("server-only", () => ({}));
vi.mock("@/lib/careers/applications", () => ({
  getApplication: async (id) => st.apps[id] ?? null,
  updateApplication: async (id, patch, by, lines) => {
    st.updates.push({ id, patch, lines });
    return { ...st.apps[id], ...patch };
  },
  deleteApplication: async (id) => {
    st.deleted.push(id);
    delete st.apps[id];
  },
  getTagList: async () => ["Kolkata", "Strong portfolio"],
}));
vi.mock("@/lib/careers/cloudinary", () => ({
  deleteResume: async () => st.resumeOk,
}));
vi.mock("@/lib/careers/notify", () => ({
  sendRejectionEmail: async () => (st.emails++, true),
}));
vi.mock("@/lib/activity/log", () => ({
  logActivity: async (e) => (st.logs.push(e), true),
  cleanReason: (v) =>
    typeof v === "string" && v.trim().length >= 3 ? v.trim() : null,
}));
const { changeApplication, removeApplication } =
  await import("@/lib/careers/actions");
const actor = { id: "u1", full_name: "Hema", role: "hr" };

beforeEach(() => {
  Object.assign(st, {
    apps: {
      a1: {
        _id: "a1",
        fullName: "Asha Roy",
        email: "asha@x.in",
        jobTitle: "Dev",
        status: "new",
        resume: { publicId: "p" },
      },
    },
    updates: [],
    deleted: [],
    logs: [],
    emails: 0,
    resumeOk: true,
  });
});

describe("careers actions", () => {
  it("needs a reason to reject, and sends email only when ticked", async () => {
    expect(
      (await changeApplication("a1", { status: "rejected" }, actor)).status
    ).toBe(400);
    const r = await changeApplication(
      "a1",
      { status: "rejected", reject: { reason: "not_a_fit" } },
      actor
    );
    expect(r.app.rejectReason).toBe("not_a_fit");
    expect(st.emails).toBe(0);
    st.apps.a1.status = "new";
    await changeApplication(
      "a1",
      {
        status: "rejected",
        reject: { reason: "position_filled", email: true },
      },
      actor
    );
    expect(st.emails).toBe(1);
    expect(st.logs.at(-1).action).toBe("careers.reject");
  });
  it("archives, tags from the list only, and rates", async () => {
    expect(
      (await changeApplication("a1", { archived: true }, actor)).app.archived
    ).toBe(true);
    expect(st.logs.at(-1).action).toBe("careers.archive");
    expect(
      (await changeApplication("a1", { tags: ["VIP"] }, actor)).status
    ).toBe(400);
    expect(
      (await changeApplication("a1", { tags: ["kolkata"] }, actor)).app.tags
    ).toEqual(["Kolkata"]);
    expect(
      (await changeApplication("a1", { rating: 4 }, actor)).app.ratings[0]
    ).toMatchObject({ byId: "u1", score: 4 });
    expect((await changeApplication("a1", { rating: 9 }, actor)).status).toBe(
      400
    );
  });
  it("deletes with a reason, removes the resume first, logs no personal data", async () => {
    expect((await removeApplication("a1", "", actor)).status).toBe(400);
    st.resumeOk = false;
    expect(
      (await removeApplication("a1", "Candidate asked", actor)).status
    ).toBe(502);
    expect(st.deleted).toHaveLength(0);
    st.resumeOk = true;
    expect((await removeApplication("a1", "Candidate asked", actor)).ok).toBe(
      true
    );
    expect(st.deleted).toEqual(["a1"]);
    expect(JSON.stringify(st.logs.at(-1))).not.toMatch(/Asha|asha@x\.in/);
    expect((await removeApplication("a1", "Again please", actor)).already).toBe(
      true
    );
  });
});
