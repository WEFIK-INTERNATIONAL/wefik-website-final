import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("server-only", () => ({}));
const { credentials, isSheetConfigured } =
  await import("@/lib/prospects/sheets");

const KEY = "-----BEGIN PRIVATE KEY-----\nABC\n-----END PRIVATE KEY-----\n";
afterEach(() => {
  delete process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
  delete process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
});

describe("service account credentials", () => {
  it("reads the key with escaped line breaks and quotes", () => {
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL = "bot@p.iam.gserviceaccount.com";
    process.env.GOOGLE_SERVICE_ACCOUNT_KEY = `"${KEY.replace(/\n/g, "\\n")}"`;
    expect(credentials().key).toBe(KEY.trim());
    expect(isSheetConfigured()).toBe(true);
  });
  it("accepts the whole JSON file pasted as the key", () => {
    process.env.GOOGLE_SERVICE_ACCOUNT_KEY = JSON.stringify({
      client_email: "bot@p.iam.gserviceaccount.com",
      private_key: KEY,
    });
    expect(credentials()).toEqual({
      email: "bot@p.iam.gserviceaccount.com",
      key: KEY.trim(),
    });
    expect(isSheetConfigured()).toBe(true);
  });
  it("prefers the file's robot email over a wrong email setting", () => {
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL = "info.wefik@gmail.com";
    process.env.GOOGLE_SERVICE_ACCOUNT_KEY = JSON.stringify({
      client_email: "bot@p.iam.gserviceaccount.com",
      private_key: KEY,
    });
    expect(credentials().email).toBe("bot@p.iam.gserviceaccount.com");
  });
  it("is not configured without a real key", () => {
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL = "bot@p";
    process.env.GOOGLE_SERVICE_ACCOUNT_KEY = "nonsense";
    expect(isSheetConfigured()).toBe(false);
  });
});
