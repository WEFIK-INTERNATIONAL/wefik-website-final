import { describe, it, expect, vi } from "vitest";
vi.mock("server-only", () => ({}));
const { signParams, resumeDownloadUrl } =
  await import("@/lib/careers/cloudinary");

describe("Cloudinary signing", () => {
  it("matches Cloudinary's documented example", () => {
    // From Cloudinary's "Generating authentication signatures" guide.
    expect(
      signParams({ public_id: "sample_image", timestamp: 1315060510 }, "abcd")
    ).toBe("b4ad47fb4e25c7bf5f92a20089f9db59bc302313");
  });

  it("builds an expiring private download link without exposing the secret", () => {
    process.env.CLOUDINARY_CLOUD_NAME = "demo";
    process.env.CLOUDINARY_API_KEY = "123";
    process.env.CLOUDINARY_API_SECRET = "top-secret";
    const url = new URL(resumeDownloadUrl("wefik/careers/resumes/a.pdf", 600));
    expect(url.origin + url.pathname).toBe(
      "https://api.cloudinary.com/v1_1/demo/raw/download"
    );
    expect(url.searchParams.get("type")).toBe("authenticated");
    expect(
      Number(url.searchParams.get("expires_at")) -
        Number(url.searchParams.get("timestamp"))
    ).toBe(600);
    expect(url.searchParams.get("signature")).toMatch(/^[0-9a-f]{40}$/);
    expect(url.toString()).not.toContain("top-secret");
  });
});

describe("deleteResume", () => {
  it("signs a destroy request and treats 'not found' as deleted", async () => {
    process.env.CLOUDINARY_CLOUD_NAME = "demo";
    process.env.CLOUDINARY_API_KEY = "k";
    process.env.CLOUDINARY_API_SECRET = "s";
    const calls = [];
    const orig = globalThis.fetch;
    globalThis.fetch = async (url, init) => {
      calls.push({ url, body: Object.fromEntries(init.body) });
      return new Response(JSON.stringify({ result: "not found" }), {
        status: 200,
      });
    };
    const { deleteResume } = await import("@/lib/careers/cloudinary");
    expect(await deleteResume("wefik/careers/resumes/a.pdf")).toBe(true);
    expect(calls[0].url).toBe(
      "https://api.cloudinary.com/v1_1/demo/raw/destroy"
    );
    expect(calls[0].body).toMatchObject({
      public_id: "wefik/careers/resumes/a.pdf",
      type: "authenticated",
      api_key: "k",
    });
    expect(calls[0].body.signature).toMatch(/^[0-9a-f]{40}$/);
    globalThis.fetch = orig;
  });
});
