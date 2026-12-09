import { describe, it, expect, vi, beforeEach } from "vitest";

const created = [];

vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }),
}));

vi.mock("@/sanity/lib/client", () => ({
  serverClient: {
    create: async (doc) => {
      created.push(doc);
      return { _id: "doc-1" };
    },
  },
}));

const { submitApplication } = await import("@/app/actions/careers");

const valid = {
  fullName: "Asha Roy",
  email: "asha@example.org",
  phone: "",
  portfolioUrl: "",
  resumeUrl: "https://drive.google.com/file/d/abc",
  message: "I would love to join the design team.",
  jobTitle: "Product Designer",
};

describe("submitApplication", () => {
  beforeEach(() => {
    created.length = 0;
    process.env.SANITY_API_TOKEN = "test-token";
  });

  it("stores a valid application", async () => {
    const result = await submitApplication(valid);
    expect(result).toEqual({ success: true });
    expect(created).toHaveLength(1);
    expect(created[0]).toMatchObject({
      _type: "jobApplication",
      status: "new",
      email: "asha@example.org",
    });
  });

  it("rejects payloads that skip the browser validation", async () => {
    const result = await submitApplication({ ...valid, email: "nope" });
    expect(result.success).toBe(false);
    expect(created).toHaveLength(0);
  });

  it("rejects non-http resume links", async () => {
    const result = await submitApplication({
      ...valid,
      resumeUrl: "javascript:alert(1)",
    });
    expect(result.success).toBe(false);
    expect(created).toHaveLength(0);
  });

  it("drops unknown fields", async () => {
    await submitApplication({ ...valid, status: "hired", _id: "x" });
    expect(created[0].status).toBe("new");
    expect(created[0]._id).toBeUndefined();
  });

  it("fails clearly when the write token is missing", async () => {
    delete process.env.SANITY_API_TOKEN;
    const result = await submitApplication(valid);
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/career@wefik.in/);
  });
});
