import { describe, it, expect, vi, beforeEach } from "vitest";
import { createHash } from "node:crypto";

const st = {};
vi.mock("server-only", () => ({}));
vi.mock("@/lib/learning/certificates", () => ({
  askLms: async (path) => (st.asked.push(path), st.answer),
}));
vi.mock("@/lib/careers/actions", () => ({
  changeApplication: async (id, body, actor) => (
    st.changed.push({ id, body, actor }),
    { app: { _id: id, status: body.status } }
  ),
}));
vi.mock("@/lib/careers/jobs", () => ({
  listJobs: async () => [
    { slug: "dev", title: "Developer", isOpen: true },
    { slug: "old", title: "Old", isOpen: false },
  ],
  saveJob: async (j) => (st.jobs.push(j), { slug: j.slug ?? "new-job" }),
}));
vi.mock("@/lib/careers/applications", () => ({
  listApplications: async () => st.apps,
  getApplication: async (id) => st.apps.find((a) => a._id === id) ?? null,
  getOpenJob: async (slug) =>
    slug === "dev" ? { _id: "job1", title: "Developer", slug } : null,
  findDuplicate: async (email) => (email === "old@x.in" ? { _id: "x" } : null),
  createManualApplication: async (a) => (
    st.created.push(a),
    { _id: "applications.new", ...a.fields, status: "new" }
  ),
}));
vi.mock("@/lib/careers/cloudinary", () => ({
  isStorageConfigured: () => true,
  resumeDownloadUrl: (id) => `https://files/${id}`,
}));
vi.mock("@/lib/careers/notify", () => ({
  tellReferred: async (a) => st.told.push(a),
}));
vi.mock("@/lib/activity/log", () => ({
  logActivity: async (e) => (st.logs.push(e), true),
}));
const { POST } = await import("@/app/api/hr/careers/route");

const word = "a".repeat(64);
const sha = (s) => createHash("sha256").update(s).digest("hex");
const send = (ask, over = {}) => {
  const text = JSON.stringify(ask);
  st.answer = { confirmed: true, sha: sha(text) };
  Object.assign(st.answer, over.answer);
  return POST(
    new Request("https://www.wefik.in/api/hr/careers", {
      method: "POST",
      body: JSON.stringify({ word, ask: over.text ?? text }),
    })
  );
};
const by = { name: "Aditi Rao", email: "hr@wefik.in" };

beforeEach(() =>
  Object.assign(st, {
    asked: [],
    changed: [],
    created: [],
    jobs: [],
    logs: [],
    told: [],
    apps: [
      {
        _id: "applications.1",
        fullName: "Ravi Das",
        email: "ravi@x.in",
        jobTitle: "Developer",
        jobSlug: "dev",
        status: "interviewing",
        ref: "ABC234",
        appliedAt: "2027-01-01",
        resume: { publicId: "p1" },
      },
      {
        _id: "applications.2",
        fullName: "Mina Pal",
        email: "mina@x.in",
        jobTitle: "Developer",
        status: "new",
        appliedAt: "2027-01-02",
      },
    ],
  })
);

describe("the HR portal asks the website", () => {
  it("believes only what the HR server confirms, for exactly this question", async () => {
    expect(
      (await send({ kind: "board" }, { answer: { confirmed: false } })).status
    ).toBe(403);
    expect(
      (
        await send(
          { kind: "jobs" },
          { text: JSON.stringify({ kind: "board" }) }
        )
      ).status
    ).toBe(403);
    const bad = await POST(
      new Request("https://x/", {
        method: "POST",
        body: JSON.stringify({ word: "short", ask: "{}" }),
      })
    );
    expect(bad.status).toBe(400);
    expect(st.asked).toEqual([
      `hr-link/confirm/${word}`,
      `hr-link/confirm/${word}`,
    ]);
  });
  it("gives the candidates without storage ids", async () => {
    const r = await (await send({ kind: "board" })).json();
    expect(r.apps).toHaveLength(2);
    expect(r.apps[0]).toMatchObject({
      id: "applications.1",
      ref: "ABC234",
      hasResume: true,
    });
    expect(JSON.stringify(r)).not.toContain("p1");
  });
  it("for referrals: the stage and first name, no contact details", async () => {
    const r = await (await send({ kind: "referred" })).json();
    expect(r.apps).toEqual([
      {
        id: "applications.1",
        ref: "ABC234",
        firstName: "Ravi",
        jobTitle: "Developer",
        jobSlug: "dev",
        status: "interviewing",
        appliedAt: "2027-01-01",
      },
    ]);
  });
  it("changes a candidate in the name of the person", async () => {
    await send({
      kind: "change",
      id: "applications.1",
      body: { status: "hired", rating: 5 },
      by,
    });
    expect(st.changed[0]).toMatchObject({
      id: "applications.1",
      body: { status: "hired" },
      actor: { id: null, full_name: "Aditi Rao" },
    });
    expect(st.changed[0].body.rating).toBeUndefined();
    expect(
      (await send({ kind: "change", id: "settings", body: {}, by })).status
    ).toBe(400);
  });
  it("adds a referred friend once, and tells the friend", async () => {
    const f = {
      fullName: "Joy Sen",
      email: "joy@x.in",
      phone: "",
      message: "We worked together",
    };
    const r = await send({
      kind: "refer",
      jobSlug: "dev",
      fields: f,
      ref: "ABC234",
      by: { name: "Asha Roy" },
    });
    expect(r.status).toBe(200);
    expect(st.created[0]).toMatchObject({ source: "Referral", ref: "ABC234" });
    expect(st.told).toHaveLength(1);
    expect(
      (
        await send({
          kind: "refer",
          jobSlug: "dev",
          fields: { ...f, email: "old@x.in" },
          ref: "ABC234",
          by,
        })
      ).status
    ).toBe(409);
    expect(
      (
        await send({
          kind: "refer",
          jobSlug: "old",
          fields: f,
          ref: "ABC234",
          by,
        })
      ).status
    ).toBe(404);
    expect(
      (
        await send({
          kind: "refer",
          jobSlug: "dev",
          fields: { ...f, email: "no" },
          ref: "ABC234",
          by,
        })
      ).status
    ).toBe(400);
  });
  it("resume link and jobs", async () => {
    expect(
      (await (await send({ kind: "resume", id: "applications.1", by })).json())
        .url
    ).toBe("https://files/p1");
    expect(
      (await send({ kind: "resume", id: "applications.2", by })).status
    ).toBe(404);
    expect((await (await send({ kind: "jobs" })).json()).jobs).toHaveLength(2);
    expect((await send({ kind: "job", job: { title: "" }, by })).status).toBe(
      400
    );
    expect(
      (
        await send({
          kind: "job",
          job: { title: "Designer", type: "Full-time", location: "Remote" },
          by,
        })
      ).status
    ).toBe(200);
    expect(st.jobs[0]).toMatchObject({ title: "Designer", isOpen: true });
  });
});
