import { describe, it, expect, vi, beforeEach } from "vitest";
vi.mock("server-only", () => ({}));

const state = {};
const reset = () =>
  Object.assign(state, {
    rows: [],
    events: [],
    zooms: [],
    notified: [],
    busy: [],
    connected: true,
    zoom: true,
    failEvent: false,
    failMove: false,
  });
reset();

vi.mock("@/lib/booking/google", () => ({
  googleStatus: async () => ({ connected: state.connected }),
  // Real calendars include events we created.
  busyTimes: async () => [
    ...state.busy,
    ...state.events
      .filter((e) => e.start && !e.deleted && !e.gone)
      .map((e) => ({ start: e.start, end: e.end })),
  ],
  createEvent: async (e) => {
    await new Promise((r) => setTimeout(r, 5));
    if (state.failEvent) throw new Error("google down");
    state.events.push(e);
    return {
      id: `ev${state.events.length}`,
      meetUrl: e.meet ? "https://meet.google.com/x" : null,
    };
  },
  moveEvent: async (id, p) => {
    if (state.failMove) throw new Error("google down");
    const ev = state.events[Number(id.slice(2)) - 1];
    Object.assign(ev, { start: p.start, end: p.end });
  },
  deleteEvent: async (id) => {
    const ev = state.events[Number(id.slice(2)) - 1];
    if (ev) ev.gone = true;
    state.events.push({ deleted: id });
  },
}));
vi.mock("@/lib/booking/zoom", () => ({
  zoomConfigured: () => state.zoom,
  createZoomMeeting: async () => (
    state.zooms.push("z"),
    { id: "z1", url: "https://zoom.us/j/1" }
  ),
  moveZoomMeeting: async () => null,
  deleteZoomMeeting: async () => state.zooms.push("deleted"),
}));
vi.mock("@/lib/booking/notify", () => ({
  notifyBooking: async (b, k) => state.notified.push(k),
  alertTeam: async () => null,
  TYPE_LABEL: {
    meet: "Google Meet",
    zoom: "Zoom",
    phone: "Phone call",
    whatsapp: "WhatsApp call",
    telegram: "Telegram call",
  },
  meetingLine: () => "line",
  manageUrl: (b) => `https://www.wefik.in/book/manage#token=${b.token}`,
}));
vi.mock("@/lib/booking/reminder", () => ({
  scheduleReminder: async () => null,
}));
vi.mock("@/lib/booking/store", async () => {
  class SlotTakenError extends Error {}
  let n = 0;
  return {
    SlotTakenError,
    bookedBusy: async () =>
      state.rows
        .filter((r) => r.status === "confirmed")
        .map((r) => ({ start: r.start_at, end: r.end_at })),
    findByIdem: async (k) => state.rows.find((r) => r.idem_key === k) || null,
    countUpcomingByEmail: async (email) =>
      state.rows.filter(
        (r) => r.status === "confirmed" && r.guest_email === email
      ).length,
    createBooking: async (input) => {
      const same = state.rows.find((r) => r.idem_key === input.idem_key);
      if (same) return same;
      if (
        state.rows.some(
          (r) => r.status === "confirmed" && r.start_at === input.start_at
        )
      )
        throw new SlotTakenError();
      const row = {
        id: `id-${"x".repeat(30)}${n++}`,
        token: `t${n}`.padEnd(43, "t"),
        status: "confirmed",
        processing_at: null,
        ...input,
      };
      state.rows.push(row);
      return row;
    },
    claimProcessing: async (id) => {
      const r = state.rows.find((x) => x.id === id);
      if (!r || r.processing_at) return null;
      r.processing_at = "now";
      return r;
    },
    updateBooking: async (id, patch) => {
      const r = state.rows.find((x) => x.id === id);
      if (
        patch.start_at &&
        state.rows.some(
          (x) =>
            x !== r && x.status === "confirmed" && x.start_at === patch.start_at
        )
      )
        throw new SlotTakenError();
      return Object.assign(r, patch);
    },
    findByToken: async (t) => state.rows.find((r) => r.token === t) || null,
  };
});

import {
  availability,
  book,
  reschedule,
  cancel,
  BookingError,
} from "@/lib/booking/service";

const NOW = new Date("2027-01-05T02:30:00Z"); // Mon 08:00 IST
const SLOT = "2027-01-05T06:30:00.000Z"; // 12:00 IST
const input = (over = {}) => ({
  type: "meet",
  start: SLOT,
  name: "Asha Roy",
  email: "asha@example.com",
  phone: "",
  note: "",
  tz: "Asia/Kolkata",
  lang: "en",
  key: "key-0001",
  ...over,
});

beforeEach(reset);

describe("booking service", () => {
  it("lists free slots and which meeting types are available", async () => {
    const a = await availability({ now: NOW, days: 1 });
    expect(a.types).toEqual(["meet", "zoom", "phone", "whatsapp", "telegram"]);
    expect(a.slots[0].start).toBe(SLOT);
    state.zoom = false;
    expect((await availability({ now: NOW, days: 1 })).types).not.toContain(
      "zoom"
    );
  });

  it("reports not configured when the calendar is not connected", async () => {
    state.connected = false;
    expect(await availability({ now: NOW })).toEqual({ configured: false });
    await expect(book(input(), { now: NOW })).rejects.toMatchObject({
      code: "not_configured",
    });
  });

  it("books a Google Meet call: event with Meet, stored, guest notified", async () => {
    const b = await book(input(), { now: NOW });
    expect(b.meeting_url).toBe("https://meet.google.com/x");
    expect(state.events[0]).toMatchObject({
      meet: true,
      guestEmail: "asha@example.com",
    });
    expect(state.notified).toEqual(["confirmed"]);
  });

  it("books Zoom with a Zoom link in the calendar event", async () => {
    const b = await book(input({ type: "zoom" }), { now: NOW });
    expect(b.meeting_url).toBe("https://zoom.us/j/1");
    expect(state.events[0].location).toBe("https://zoom.us/j/1");
  });

  it("refuses a slot that became busy, without creating an event", async () => {
    state.busy = [
      { start: "2027-01-05T06:30:00Z", end: "2027-01-05T07:00:00Z" },
    ];
    await expect(book(input(), { now: NOW })).rejects.toMatchObject({
      code: "slot_taken",
    });
    expect(state.events).toHaveLength(0);
  });

  it("refuses a slot another visitor just took", async () => {
    await book(input({ key: "key-aaaa" }), { now: NOW });
    await expect(
      book(input({ key: "key-bbbb", email: "b@x.com" }), { now: NOW })
    ).rejects.toMatchObject({ code: "slot_taken" });
    expect(state.events).toHaveLength(1);
  });

  it("a retry after a lost response returns the booking, not 'slot taken'", async () => {
    const first = await book(input(), { now: NOW });
    const again = await book(input(), { now: NOW });
    expect(again.id).toBe(first.id);
    expect(state.events).toHaveLength(1);
    expect(state.notified).toEqual(["confirmed"]);
  });

  it("a fast double submit creates one event", async () => {
    const [a, b] = await Promise.all([
      book(input(), { now: NOW }),
      book(input(), { now: NOW }),
    ]);
    expect(a.id).toBe(b.id);
    expect(state.events).toHaveLength(1);
    expect(state.notified).toEqual(["confirmed"]);
  });

  it("a retry after a failure makes a real, confirmed booking (slot not double-bookable)", async () => {
    state.failEvent = true;
    await expect(book(input(), { now: NOW })).rejects.toMatchObject({
      code: "failed",
    });
    state.failEvent = false;
    const ok = await book(input(), { now: NOW });
    expect(ok.status).toBe("confirmed");
    expect(ok.google_event_id).toBeTruthy();
    await expect(
      book(input({ key: "key-other", email: "c@x.com" }), { now: NOW })
    ).rejects.toMatchObject({ code: "slot_taken" });
  });

  it("cleans up a Zoom meeting when the calendar step fails", async () => {
    state.failEvent = true;
    await expect(
      book(input({ type: "zoom" }), { now: NOW })
    ).rejects.toMatchObject({ code: "failed" });
    expect(state.zooms).toEqual(["z", "deleted"]);
  });

  it("validates input: phone needed for phone, WhatsApp and Telegram calls", async () => {
    await expect(
      book(input({ type: "whatsapp" }), { now: NOW })
    ).rejects.toMatchObject({ code: "invalid" });
    await expect(
      book(input({ email: "nope" }), { now: NOW })
    ).rejects.toMatchObject({ code: "invalid" });
    await expect(
      book(input({ type: "fax" }), { now: NOW })
    ).rejects.toBeInstanceOf(BookingError);
    const ok = await book(
      input({ type: "whatsapp", phone: "+91 90000 00000" }),
      { now: NOW }
    );
    expect(ok.guest_phone).toBe("+91 90000 00000");
  });

  it("refuses names with links and keeps the guest's note out of the invite", async () => {
    await expect(
      book(input({ name: "Win www.evil.test" }), { now: NOW })
    ).rejects.toMatchObject({ code: "invalid" });
    await expect(
      book(input({ name: "Click https://x.y" }), { now: NOW })
    ).rejects.toMatchObject({ code: "invalid" });
    await book(input({ note: "visit http://phish.test now" }), { now: NOW });
    expect(state.events[0].description).not.toContain("phish.test");
  });

  it("limits each email to two upcoming calls", async () => {
    await book(input({ key: "key-1111", start: "2027-01-05T06:30:00.000Z" }), {
      now: NOW,
    });
    await book(input({ key: "key-2222", start: "2027-01-05T08:00:00.000Z" }), {
      now: NOW,
    });
    await expect(
      book(input({ key: "key-3333", start: "2027-01-05T10:00:00.000Z" }), {
        now: NOW,
      })
    ).rejects.toMatchObject({ code: "limit" });
  });

  it("falls back to Kolkata time for an invalid time zone", async () => {
    const b = await book(input({ tz: "Mars/Base" }), { now: NOW });
    expect(b.guest_tz).toBe("Asia/Kolkata");
  });

  it("reschedules to a free time and notifies; a wrong token is not found", async () => {
    const b = await book(input(), { now: NOW });
    const moved = await reschedule(b.token, "2027-01-05T08:00:00.000Z", {
      now: NOW,
    });
    expect(moved.start_at).toBe("2027-01-05T08:00:00.000Z");
    expect(state.events[0].start).toBe("2027-01-05T08:00:00.000Z");
    expect(state.notified).toEqual(["confirmed", "rescheduled"]);
    await expect(
      reschedule("w".repeat(43), SLOT, { now: NOW })
    ).rejects.toMatchObject({ code: "not_found" });
    await expect(
      reschedule(b.token, "not-a-date", { now: NOW })
    ).rejects.toMatchObject({ code: "invalid" });
  });

  it("a failed calendar move leaves the booking where it was", async () => {
    const b = await book(input(), { now: NOW });
    state.failMove = true;
    await expect(
      reschedule(b.token, "2027-01-05T08:00:00.000Z", { now: NOW })
    ).rejects.toMatchObject({ code: "failed" });
    expect(state.rows[0].start_at).toBe(SLOT);
    expect(state.notified).toEqual(["confirmed"]);
  });

  it("cancels: status cancelled, event removed, notified", async () => {
    const b = await book(input(), { now: NOW });
    const c = await cancel(b.token);
    expect(c.status).toBe("cancelled");
    expect(state.events.some((e) => e.deleted === "ev1")).toBe(true);
    expect(state.notified.at(-1)).toBe("cancelled");
  });
});
