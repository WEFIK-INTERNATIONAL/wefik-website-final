import { describe, it, expect, vi, beforeEach } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("@upstash/qstash", () => ({
  Client: class {
    publishJSON() {
      return Promise.resolve({ messageId: "msg-1" });
    }
  },
  Receiver: class {},
}));
const sent = [];
vi.mock("@/lib/resend", () => ({
  getResend: () => ({
    emails: { send: async (m) => (sent.push(m), { error: null }) },
  }),
}));
import { icsFor, notifyBooking, meetingLine } from "@/lib/booking/notify";

const booking = {
  id: "b1",
  token: "T".repeat(43),
  type: "meet",
  status: "confirmed",
  start_at: "2027-01-05T06:30:00.000Z",
  end_at: "2027-01-05T07:00:00.000Z",
  guest_name: "Asha Roy",
  guest_email: "asha@example.com",
  guest_phone: "+91 90000 00000",
  note: "New website",
  guest_tz: "Europe/London",
  meeting_url: "https://meet.google.com/abc-defg-hij",
};

beforeEach(() => {
  sent.length = 0;
  Object.assign(process.env, {
    RESEND_API_KEY: "re_x",
    SUPPORT_FROM_EMAIL: "WEFIK <hello@wefik.in>",
    SUPPORT_NOTIFICATION_EMAIL: "info@wefik.in",
    TELEGRAM_BOT_TOKEN: "tg",
    TELEGRAM_CHAT_ID: "42",
  });
  globalThis.fetch = vi.fn(async () => ({
    ok: true,
    json: async () => ({ ok: true }),
  }));
});

describe("booking notifications", () => {
  it("builds a calendar file for the call", () => {
    const ics = icsFor(booking, "REQUEST");
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("UID:b1@wefik.in");
    expect(ics).toContain("DTSTART:20270105T063000Z");
    expect(ics).toContain("DTEND:20270105T070000Z");
    expect(ics).toContain("https://meet.google.com/abc-defg-hij");
    expect(icsFor({ ...booking, status: "cancelled" }, "CANCEL")).toContain(
      "STATUS:CANCELLED"
    );
  });

  it("describes how each kind of call happens", () => {
    expect(meetingLine(booking)).toContain(
      "https://meet.google.com/abc-defg-hij"
    );
    expect(meetingLine({ ...booking, type: "whatsapp" })).toContain(
      "+91 90000 00000"
    );
    expect(meetingLine({ ...booking, type: "phone" })).toContain(
      "+91 90000 00000"
    );
  });

  it("emails the guest with the time in their zone and reschedule/cancel links, and alerts the team", async () => {
    const r = await notifyBooking(booking, "confirmed");
    const guest = sent.find((m) => m.to === "asha@example.com");
    expect(guest.subject).toMatch(/confirmed/i);
    expect(guest.html).toContain(`/book/manage#token=${booking.token}`);
    expect(guest.html).not.toContain("?token=");
    expect(guest.html).toContain("GMT"); // London time shown to the guest
    // Google sends the calendar invite; a second .ics would duplicate it.
    expect(guest.attachments).toBeUndefined();
    expect(sent.some((m) => m.to === "info@wefik.in")).toBe(true);
    expect(
      globalThis.fetch.mock.calls.some(([u]) =>
        String(u).includes("api.telegram.org/bottg/sendMessage")
      )
    ).toBe(true);
    expect(r.guest).toBe("sent");
  });

  it("escapes what the guest typed", async () => {
    await notifyBooking(
      { ...booking, guest_name: "<b>x</b>", note: "<script>" },
      "confirmed"
    );
    const team = sent.find((m) => m.to === "info@wefik.in");
    expect(team.html).not.toContain("<script>");
    expect(team.html).toContain("&lt;b&gt;x&lt;/b&gt;");
  });

  it("never throws when a channel is not set up", async () => {
    delete process.env.RESEND_API_KEY;
    delete process.env.TELEGRAM_BOT_TOKEN;
    const r = await notifyBooking(booking, "cancelled");
    expect(r).toMatchObject({
      guest: "skipped",
      team: "skipped",
      telegram: "skipped",
    });
  });
});

import { isStale } from "@/lib/booking/reminder";
describe("reminders", () => {
  it("skip bookings that moved or were cancelled", () => {
    const b = { status: "confirmed", start_at: "2027-01-05T06:30:00.000Z" };
    expect(isStale(b, { start: "2027-01-05T06:30:00.000Z" })).toBe(false);
    expect(isStale(b, { start: "2027-01-05T07:30:00.000Z" })).toBe(true);
    expect(isStale({ ...b, status: "cancelled" }, { start: b.start_at })).toBe(
      true
    );
    expect(isStale(null, { start: b.start_at })).toBe(true);
  });
});

import { scheduleReminder } from "@/lib/booking/reminder";
describe("reminder scheduling", () => {
  it("only queues reminders within QStash's 7-day delay", async () => {
    process.env.QSTASH_TOKEN = "q";
    const soon = new Date(Date.now() + 2 * 864e5).toISOString();
    const far = new Date(Date.now() + 20 * 864e5).toISOString();
    expect(await scheduleReminder({ id: "b", start_at: far })).toBeNull();
    expect(await scheduleReminder({ id: "b", start_at: soon })).toBe("msg-1");
  });
});
