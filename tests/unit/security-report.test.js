import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  reportSchema,
  makeReference,
  detectEvidenceType,
} from "@/lib/security/report";
import { AFFECTED_ASSETS, isKnownAsset } from "@/lib/security/assets";

const state = { saved: [], uploads: 0, store: true };

vi.mock("server-only", () => ({}));
vi.mock("@/lib/ai/ratelimit", () => ({
  checkRateLimit: async () => ({ success: true }),
}));
vi.mock("@/lib/careers/cloudinary", () => ({
  isStorageConfigured: () => true,
  uploadPrivateFile: async (buf, type, folder) => {
    state.uploads++;
    return { publicId: `${folder}/x.${type.ext}`, bytes: buf.length };
  },
}));
vi.mock("@/lib/security/store", () => ({
  isReportStoreConfigured: () => state.store,
  saveReport: async (f, ref, ev) => {
    state.saved.push({ f, ref, ev });
    return {};
  },
  notifyReport: vi.fn(async () => []),
}));

const { POST } = await import("@/app/api/security/report/route");

const valid = {
  email: "Researcher@Example.com",
  asset: "website",
  assetUrl: "https://www.wefik.in/contact",
  vulnType: "Cross-site scripting (XSS)",
  severity: "high",
  title: "Stored XSS in contact form",
  description:
    "The message field is rendered without escaping in the admin email view.",
  steps: "1. Open /contact\n2. Send <img src=x onerror=alert(1)>",
  impact: "Script runs for staff who open the lead.",
  disclosure: "private",
  agreePolicy: "yes",
  agreeConduct: "yes",
  agreeConfidential: "yes",
};

function request(fields, file) {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  if (file) form.append("evidence", file);
  return new Request("https://www.wefik.in/api/security/report", {
    method: "POST",
    headers: { origin: "https://www.wefik.in" },
    body: form,
  });
}

describe("security report rules", () => {
  it("accepts a complete report and lower-cases the email", () => {
    const r = reportSchema.safeParse(valid);
    expect(r.success).toBe(true);
    expect(r.data.email).toBe("researcher@example.com");
  });

  it("requires all three confirmations", () => {
    expect(reportSchema.safeParse({ ...valid, agreeConduct: "" }).success).toBe(
      false
    );
  });

  it("rejects non-http proof-of-concept links", () => {
    expect(
      reportSchema.safeParse({ ...valid, pocUrl: "javascript:alert(1)" })
        .success
    ).toBe(false);
    expect(
      reportSchema.safeParse({ ...valid, pocUrl: "https://gist.github.com/x" })
        .success
    ).toBe(true);
  });

  it("makes readable references without 0/O/1/I", () => {
    const ref = makeReference(new Date("2026-12-31T10:00:00Z"), () => 0.5);
    expect(ref).toMatch(/^SEC-20261231-[2-9A-HJ-NP-Z]{4}$/);
  });

  it("lists the website, portal, every product and a catch-all", () => {
    const v = AFFECTED_ASSETS.map((a) => a.value);
    expect(v[0]).toBe("website");
    expect(v).toContain("portal");
    expect(v).toContain("weclip");
    expect(v.at(-1)).toBe("other");
    expect(isKnownAsset("nope")).toBe(false);
  });

  it("detects evidence by its bytes", () => {
    expect(detectEvidenceType(Buffer.from("%PDF-1.7"))?.ext).toBe("pdf");
    expect(
      detectEvidenceType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 1]))?.ext
    ).toBe("png");
    expect(detectEvidenceType(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))?.ext).toBe(
      "jpg"
    );
    expect(
      detectEvidenceType(Buffer.from("GET /api HTTP/1.1\nHost: x"))?.ext
    ).toBe("txt");
    expect(
      detectEvidenceType(Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0x03]))
    ).toBeNull(); // .exe
  });
});

describe("POST /api/security/report", () => {
  beforeEach(() => {
    state.saved = [];
    state.uploads = 0;
    state.store = true;
  });

  it("saves a valid report and returns its reference", async () => {
    const res = await POST(request(valid));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.reference).toMatch(/^SEC-/);
    expect(state.saved).toHaveLength(1);
  });

  it("stores a PDF evidence file privately", async () => {
    const file = new File([Buffer.from("%PDF-1.7 test")], "poc.pdf", {
      type: "application/pdf",
    });
    await POST(request(valid, file));
    expect(state.uploads).toBe(1);
    expect(state.saved[0].ev.publicId).toContain("wefik/security/evidence");
  });

  it("refuses a disguised executable", async () => {
    const file = new File(
      [Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0x03])],
      "poc.pdf"
    );
    const res = await POST(request(valid, file));
    expect(res.status).toBe(400);
    expect(state.saved).toHaveLength(0);
  });

  it("refuses an unknown product", async () => {
    const res = await POST(request({ ...valid, asset: "someone-else" }));
    expect(res.status).toBe(400);
  });

  it("names the missing field in plain words", async () => {
    const res = await POST(request({ ...valid, steps: "" }));
    expect((await res.json()).error).toContain("Steps to reproduce");
  });

  it("silently drops spam-trap submissions", async () => {
    const res = await POST(request({ ...valid, company: "Acme" }));
    expect(res.status).toBe(200);
    expect(state.saved).toHaveLength(0);
  });

  it("rejects other origins", async () => {
    const req = new Request("https://www.wefik.in/api/security/report", {
      method: "POST",
      headers: { origin: "https://evil.example" },
      body: new FormData(),
    });
    expect((await POST(req)).status).toBe(403);
  });
});
