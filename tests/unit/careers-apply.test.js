import { describe, it, expect, vi, beforeEach } from "vitest";

const state = {
  job: {
    _id: "job-1",
    title: "Frontend Developer",
    slug: "frontend-developer",
  },
  dup: false,
  created: [],
  uploads: 0,
  storage: true,
};

vi.mock("server-only", () => ({}));
vi.mock("@/lib/ai/ratelimit", () => ({
  checkRateLimit: async () => ({ success: true }),
}));
vi.mock("@/lib/careers/cloudinary", () => ({
  isStorageConfigured: () => state.storage,
  uploadResume: async (buf, type) => {
    state.uploads++;
    return {
      publicId: `wefik/careers/resumes/x.${type.ext}`,
      bytes: buf.length,
    };
  },
}));
vi.mock("@/lib/careers/applications", () => ({
  isApplicationStoreConfigured: () => true,
  getOpenJob: async (slug) => (slug === state.job.slug ? state.job : null),
  hasRecentApplication: async () => state.dup,
  createApplication: async (a) => {
    state.created.push(a);
    return { _id: "applications.abc" };
  },
  resumePortalLink: (id) =>
    `https://portal.wefik.in/portal/careers/${id}/resume`,
}));
const notify = vi.fn(async () => []);
vi.mock("@/lib/careers/notify", () => ({
  notifyNewApplication: (...a) => notify(...a),
  HR_EMAIL: "info@wefik.in",
}));

const { POST } = await import("@/app/api/careers/apply/route");

function req(fields, file) {
  const fd = new FormData();
  const base = {
    fullName: "Asha Roy",
    email: "asha@example.org",
    phone: "",
    portfolioUrl: "",
    resumeUrl: "",
    message: "I would love to join the frontend team.",
    jobSlug: "frontend-developer",
    ...fields,
  };
  for (const [k, v] of Object.entries(base)) fd.append(k, v);
  if (file) fd.append("resume", file);
  return new Request("https://www.wefik.in/api/careers/apply", {
    method: "POST",
    body: fd,
    headers: { "x-forwarded-for": "203.0.113.7" },
  });
}
const pdf = (size = 2000) =>
  new File(
    [Buffer.concat([Buffer.from("%PDF-1.4\n"), Buffer.alloc(size)])],
    "cv.pdf",
    { type: "application/pdf" }
  );

describe("POST /api/careers/apply", () => {
  beforeEach(() => {
    state.created.length = 0;
    state.uploads = 0;
    state.dup = false;
    state.storage = true;
    notify.mockClear();
  });

  it("stores an application with an uploaded resume and alerts the team", async () => {
    const res = await POST(req({}, pdf()));
    expect(res.status).toBe(200);
    expect(state.uploads).toBe(1);
    expect(state.created[0].resume).toMatchObject({
      format: "pdf",
      fileName: "cv.pdf",
    });
    expect(state.created[0].job._id).toBe("job-1");
    expect(notify).toHaveBeenCalledOnce();
  });

  it("accepts a resume link instead of a file", async () => {
    const res = await POST(
      req({ resumeUrl: "https://drive.google.com/file/d/abc" })
    );
    expect(res.status).toBe(200);
    expect(state.uploads).toBe(0);
  });

  it("requires a resume file or link", async () => {
    expect((await POST(req({}))).status).toBe(400);
  });

  it("refuses files that are not PDF or Word, whatever their name", async () => {
    const fake = new File(
      [Buffer.from("MZ\x90\x00 program bytes here")],
      "cv.pdf"
    );
    expect((await POST(req({}, fake))).status).toBe(415);
    expect(state.created).toHaveLength(0);
  });

  it("refuses files over 4 MB", async () => {
    expect((await POST(req({}, pdf(4 * 1024 * 1024 + 10)))).status).toBe(413);
  });

  it("refuses closed or unknown roles and repeat applications", async () => {
    expect((await POST(req({ jobSlug: "old-role" }, pdf()))).status).toBe(404);
    state.dup = true;
    expect((await POST(req({}, pdf()))).status).toBe(409);
    expect(state.created).toHaveLength(0);
  });

  it("silently drops spam-trap submissions", async () => {
    const res = await POST(req({ company: "Bot Inc" }, pdf()));
    expect(res.status).toBe(200);
    expect(state.created).toHaveLength(0);
  });

  it("rejects bad fields", async () => {
    expect((await POST(req({ email: "nope" }, pdf()))).status).toBe(400);
    expect((await POST(req({ resumeUrl: "javascript:alert(1)" }))).status).toBe(
      400
    );
  });

  it("points to email when resume storage is down", async () => {
    state.storage = false;
    const res = await POST(req({}, pdf()));
    expect(res.status).toBe(503);
    expect((await res.json()).error).toMatch(/info@wefik.in/);
  });
});
