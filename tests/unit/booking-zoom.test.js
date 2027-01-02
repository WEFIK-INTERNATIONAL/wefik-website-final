import { describe, it, expect, vi, beforeEach } from "vitest";
vi.mock("server-only", () => ({}));
import { zoomConfigured, createZoomMeeting } from "@/lib/booking/zoom";

const calls = [];
beforeEach(() => {
  calls.length = 0;
  Object.assign(process.env, {
    ZOOM_ACCOUNT_ID: "acc",
    ZOOM_CLIENT_ID: "cid",
    ZOOM_CLIENT_SECRET: "sec",
  });
  globalThis.fetch = vi.fn(async (url, opts = {}) => {
    calls.push({ url: String(url), opts });
    if (String(url).includes("zoom.us/oauth/token"))
      return {
        ok: true,
        json: async () => ({ access_token: "zt", expires_in: 3600 }),
      };
    return {
      ok: true,
      status: 201,
      json: async () => ({ id: 987, join_url: "https://zoom.us/j/987" }),
    };
  });
});

describe("zoom", () => {
  it("knows when it is set up", () => {
    expect(zoomConfigured()).toBe(true);
    delete process.env.ZOOM_CLIENT_SECRET;
    expect(zoomConfigured()).toBe(false);
  });

  it("creates a scheduled meeting for the booked time", async () => {
    const m = await createZoomMeeting({
      topic: "WEFIK call",
      start: "2027-01-05T06:30:00.000Z",
      duration: 30,
    });
    expect(m).toEqual({ id: "987", url: "https://zoom.us/j/987" });
    const tok = calls[0];
    expect(tok.url).toContain("grant_type=account_credentials");
    expect(tok.url).toContain("account_id=acc");
    expect(tok.opts.headers.Authorization).toBe(
      `Basic ${Buffer.from("cid:sec").toString("base64")}`
    );
    const body = JSON.parse(calls[1].opts.body);
    expect(body).toMatchObject({
      type: 2,
      start_time: "2027-01-05T06:30:00Z",
      duration: 30,
    });
  });
});
