import { describe, it, expect, vi, beforeEach } from "vitest";
vi.mock("server-only", () => ({}));

const state = {
  rows: [],
  events: [],
  zooms: [],
  notified: [],
  busy: [],
  connected: true,
  zoom: true,
};
vi.mock("@/lib/booking/google", () => ({
  googleStatus: async () => ({ connected: state.connected }),
  busyTimes: async () => state.busy,
  createEvent: async (e) => (
    state.events.push(e),
    {
      id: `ev${state.events.length}`,
      meetUrl: e.meet ? "https://meet.google.com/x" : null,
    }
  ),
  moveEvent: async () => ({}),
  deleteEvent: async (id) => state.events.push({ deleted: id }),
}));
vi.mock("@/lib/booking/zoom", () => ({
  zoomConfigured: () => state.zoom,
  createZoomMeeting: async () => (
    state.zooms.push(1),
    { id: "z1", url: "https://zoom.us/j/1" }
  ),
  moveZoomMeeting: async () => null,
  deleteZoomMeeting: async () => null,
}));
vi.mock("@/lib/booking/notify", () => ({
  notifyBooking: async (b, k) => state.notified.push(k),
  TYPE_LABEL: {
    meet: "Google Meet",
    zoom: "Zoom",
    phone: "Phone call",
    whatsapp: "WhatsApp call",
    telegram: "Telegram call",
  },
  meetingLine: () => "line",
  manageUrl: (b) => `https://www.wefik.in/book/manage?token=${b.token}`,
}));
vi.mock("@/lib/booking/reminder", () => ({
  scheduleReminder: async () => null,
}));
vi.mock("@/lib/booking/store", async () => {
  class SlotTakenError extends Error {}
  return {
    SlotTakenError,
    bookedBusy: async () => [],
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
        id: `id-${"x".repeat(30)}${state.rows.length}`,
        token: "t".repeat(43),
        status: "confirmed",
        ...input,
      };
      state.rows.push(row);
      return row;
    },
    updateBooking: async (id, patch) =>
      Object.assign(
        state.rows.find((r) => r.id === id),
        patch
      ),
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

beforeEach(() => {
  Object.assign(state, {
    rows: [],
    events: [],
    zooms: [],
    notified: [],
    busy: [],
    connected: true,
    zoom: true,
  });
});

describe("booking service", () => {
  it("lists free slots and which meeting types are available", async () => {
    const a = await availability({ now: NOW, days: 1 });
    expect(a.configured).toBe(true);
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
    expect(state.events[0].meet).toBe(false);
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

  it("a double submit creates one booking and one event", async () => {
    const first = await book(input(), { now: NOW });
    const again = await book(input(), { now: NOW });
    expect(again.id).toBe(first.id);
    expect(state.events).toHaveLength(1);
    expect(state.notified).toEqual(["confirmed"]);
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

  it("reschedules to a free time and notifies; a wrong token is not found", async () => {
    const b = await book(input(), { now: NOW });
    const moved = await reschedule(b.token, "2027-01-05T08:00:00.000Z", {
      now: NOW,
    });
    expect(moved.start_at).toBe("2027-01-05T08:00:00.000Z");
    expect(state.notified).toEqual(["confirmed", "rescheduled"]);
    await expect(
      reschedule("w".repeat(43), SLOT, { now: NOW })
    ).rejects.toMatchObject({ code: "not_found" });
  });

  it("cancels: status cancelled, event removed, notified", async () => {
    const b = await book(input(), { now: NOW });
    const c = await cancel(b.token);
    expect(c.status).toBe("cancelled");
    expect(state.events.some((e) => e.deleted === "ev1")).toBe(true);
    expect(state.notified.at(-1)).toBe("cancelled");
  });
});
