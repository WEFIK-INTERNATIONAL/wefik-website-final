import { describe, it, expect, vi, beforeEach } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/booking/store", () => ({
  getSetting: vi.fn(async () => ({
    refresh_token: "r1",
    email: "info.wefik@gmail.com",
  })),
  setSetting: vi.fn(),
}));
import { busyTimes, createEvent, googleStatus } from "@/lib/booking/google";

const calls = [];
beforeEach(() => {
  calls.length = 0;
  process.env.GOOGLE_CLIENT_ID = "cid";
  process.env.GOOGLE_CLIENT_SECRET = "sec";
  globalThis.fetch = vi.fn(async (url, opts = {}) => {
    calls.push({ url: String(url), opts });
    const u = String(url);
    const json = (d) => ({ ok: true, status: 200, json: async () => d });
    if (u.includes("oauth2.googleapis.com/token"))
      return json({ access_token: "at", expires_in: 3600 });
    if (u.includes("calendarList"))
      return json({
        items: [
          { id: "info.wefik@gmail.com", primary: true },
          { id: "team@group.calendar.google.com" },
        ],
      });
    if (u.includes("freeBusy"))
      return json({
        calendars: {
          "info.wefik@gmail.com": {
            busy: [
              { start: "2027-01-05T08:00:00Z", end: "2027-01-05T09:00:00Z" },
            ],
          },
          "team@group.calendar.google.com": {
            busy: [
              { start: "2027-01-05T10:00:00Z", end: "2027-01-05T10:30:00Z" },
            ],
          },
        },
      });
    if (u.includes("/events"))
      return json({
        id: "ev1",
        hangoutLink: "https://meet.google.com/abc-defg-hij",
      });
    return { ok: false, status: 404, json: async () => ({}) };
  });
});

describe("google calendar", () => {
  it("is connected when a refresh token and app keys exist", async () => {
    expect(await googleStatus()).toMatchObject({
      connected: true,
      email: "info.wefik@gmail.com",
    });
  });

  it("collects busy time from every calendar in the account", async () => {
    const busy = await busyTimes(
      "2027-01-05T00:00:00Z",
      "2027-01-06T00:00:00Z"
    );
    expect(busy).toHaveLength(2);
    const fb = calls.find((c) => c.url.endsWith("/freeBusy"));
    expect(JSON.parse(fb.opts.body).items.map((i) => i.id)).toEqual([
      "info.wefik@gmail.com",
      "team@group.calendar.google.com",
    ]);
  });

  it("creates the event with a Google Meet link and invites the guest", async () => {
    const ev = await createEvent({
      summary: "Call",
      description: "d",
      start: "2027-01-05T06:30:00.000Z",
      end: "2027-01-05T07:00:00.000Z",
      guestEmail: "a@x.com",
      guestName: "A",
      meet: true,
      requestId: "b1",
    });
    expect(ev).toEqual({
      id: "ev1",
      meetUrl: "https://meet.google.com/abc-defg-hij",
    });
    const c = calls.find((x) => x.url.includes("/events"));
    expect(c.url).toContain("conferenceDataVersion=1");
    expect(c.url).toContain("sendUpdates=all");
    const body = JSON.parse(c.opts.body);
    expect(body.attendees).toEqual([{ email: "a@x.com", displayName: "A" }]);
    expect(body.conferenceData.createRequest.conferenceSolutionKey.type).toBe(
      "hangoutsMeet"
    );
  });
});
