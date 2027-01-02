import "server-only";
import { z } from "zod";
import { BOOKING, MEETING_TYPES, NEEDS_PHONE } from "./config";
import { computeSlots, isSlotFree } from "./slots";
import {
  googleStatus,
  busyTimes,
  createEvent,
  moveEvent,
  deleteEvent,
} from "./google";
import {
  zoomConfigured,
  createZoomMeeting,
  moveZoomMeeting,
  deleteZoomMeeting,
} from "./zoom";
import {
  createBooking,
  updateBooking,
  findByToken,
  findByIdem,
  claimProcessing,
  countUpcomingByEmail,
  bookedBusy,
  SlotTakenError,
} from "./store";
import { notifyBooking, TYPE_LABEL, meetingLine, manageUrl } from "./notify";
import { scheduleReminder } from "./reminder";

export class BookingError extends Error {
  constructor(code, message) {
    super(message || code);
    this.code = code; // not_configured | invalid | slot_taken | not_found | limit | failed
  }
}

const MIN = 60000;
const MAX_UPCOMING_PER_EMAIL = 2;
const LINKY = /https?:|www\.|:\/\/|[\u0000-\u001f\u007f]/i;

const safeTz = (tz) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return tz;
  } catch {
    return BOOKING.timeZone;
  }
};
const types = () =>
  MEETING_TYPES.filter((t) => t !== "zoom" || zoomConfigured());

async function busyAround(fromMs, toMs) {
  const from = new Date(fromMs).toISOString();
  const to = new Date(toMs).toISOString();
  const [calendar, booked] = await Promise.all([
    busyTimes(from, to),
    bookedBusy(from, to),
  ]);
  return [...calendar, ...booked];
}

/** { configured, types, slots } — slots as ISO UTC { start, end }. */
export async function availability({
  now = new Date(),
  days = BOOKING.horizonDays,
} = {}) {
  if (!(await googleStatus()).connected) return { configured: false };
  const span = Math.min(days, BOOKING.horizonDays);
  const busy = await busyAround(
    now.getTime(),
    now.getTime() + (span + 1) * 1440 * MIN
  );
  return {
    configured: true,
    types: types(),
    duration: BOOKING.duration,
    slots: computeSlots({ busy, now, days: span }),
  };
}

const schema = z
  .object({
    type: z.enum(MEETING_TYPES),
    start: z.string().datetime(),
    name: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .refine((v) => !LINKY.test(v), "name"),
    email: z.string().trim().email().max(254),
    phone: z.string().trim().max(32).optional().default(""),
    note: z.string().trim().max(1000).optional().default(""),
    tz: z
      .string()
      .trim()
      .max(64)
      .optional()
      .default(BOOKING.timeZone)
      .transform(safeTz),
    lang: z.string().trim().max(5).optional().default("en"),
    key: z.string().trim().min(6).max(80),
  })
  .refine(
    (d) =>
      !NEEDS_PHONE.includes(d.type) || d.phone.replace(/\D/g, "").length >= 7,
    {
      path: ["phone"],
      message: "phone",
    }
  );

const description = (b) =>
  [
    `${TYPE_LABEL[b.type]} with ${b.guest_name} (${b.guest_email}${b.guest_phone ? `, ${b.guest_phone}` : ""})`,
    meetingLine(b),
    `Reschedule or cancel: ${manageUrl(b)}`,
  ]
    .filter(Boolean)
    .join("\n");

async function assertFree(startIso, now, ignore) {
  const start = new Date(startIso).getTime();
  let busy = await busyAround(start - 1440 * MIN, start + 1440 * MIN);
  // When rescheduling, the booking's own current time is not a conflict.
  if (ignore)
    busy = busy.filter(
      (x) =>
        !(
          new Date(x.start).getTime() === new Date(ignore.start_at).getTime() &&
          new Date(x.end).getTime() === new Date(ignore.end_at).getTime()
        )
    );
  const slot = {
    start: new Date(start).toISOString(),
    end: new Date(start + BOOKING.duration * MIN).toISOString(),
  };
  if (!isSlotFree(slot, busy, now)) throw new BookingError("slot_taken");
  return slot;
}

/** Books a call; a repeated submit with the same key returns the first booking. */
export async function book(raw, { now = new Date() } = {}) {
  const parsed = schema.safeParse(raw);
  if (!parsed.success)
    throw new BookingError(
      "invalid",
      parsed.error.issues[0]?.path?.join(".") || "invalid"
    );
  const d = parsed.data;
  if (!(await googleStatus()).connected)
    throw new BookingError("not_configured");
  if (d.type === "zoom" && !zoomConfigured())
    throw new BookingError("invalid", "type");

  // Same submit again (retry, lost response, double click): answer with the
  // booking it already made. A failed earlier attempt frees its key.
  const earlier = await findByIdem(d.key);
  if (earlier?.status === "confirmed") return earlier;
  if (earlier) await updateBooking(earlier.id, { idem_key: null });

  if ((await countUpcomingByEmail(d.email)) >= MAX_UPCOMING_PER_EMAIL)
    throw new BookingError("limit");

  const slot = await assertFree(d.start, now);
  let b;
  try {
    b = await createBooking({
      idem_key: d.key,
      type: d.type,
      start_at: slot.start,
      end_at: slot.end,
      guest_name: d.name,
      guest_email: d.email,
      guest_phone: d.phone || null,
      note: d.note || null,
      guest_tz: d.tz,
      lang: d.lang,
    });
  } catch (e) {
    if (e instanceof SlotTakenError) throw new BookingError("slot_taken");
    throw new BookingError("failed", e.message);
  }

  // Only one request creates the calendar event and the emails.
  const claimed = await claimProcessing(b.id);
  if (!claimed) return b;

  let zoomId = null;
  let eventId = null;
  try {
    let meetingUrl = null;
    if (b.type === "zoom") {
      const z1 = await createZoomMeeting({
        topic: `WEFIK call with ${b.guest_name}`,
        start: b.start_at,
        duration: BOOKING.duration,
      });
      meetingUrl = z1.url;
      zoomId = z1.id;
    }
    const ev = await createEvent({
      summary: `WEFIK call with ${b.guest_name} (${TYPE_LABEL[b.type]})`,
      description: description({ ...b, meeting_url: meetingUrl }),
      start: b.start_at,
      end: b.end_at,
      guestEmail: b.guest_email,
      guestName: b.guest_name,
      location: meetingUrl || TYPE_LABEL[b.type],
      meet: b.type === "meet",
      requestId: b.id,
    });
    eventId = ev.id;
    b = await updateBooking(b.id, {
      google_event_id: ev.id,
      zoom_meeting_id: zoomId,
      meeting_url: meetingUrl || ev.meetUrl,
    });
  } catch (e) {
    // Undo whatever was created, free the slot and the key for a retry.
    if (eventId) await deleteEvent(eventId).catch(() => {});
    if (zoomId) await deleteZoomMeeting(zoomId).catch(() => {});
    await updateBooking(b.id, { status: "cancelled", idem_key: null }).catch(
      () => {}
    );
    throw new BookingError("failed", e.message);
  }

  try {
    const reminder = await scheduleReminder(b);
    if (reminder) b = await updateBooking(b.id, { reminder_id: reminder });
  } catch (e) {
    console.error("[booking:reminder]", e?.message || e);
  }
  await notifyBooking(b, "confirmed");
  return b;
}

async function confirmedByToken(token) {
  const b = await findByToken(token);
  if (!b) throw new BookingError("not_found");
  return b;
}

export async function reschedule(token, start, { now = new Date() } = {}) {
  if (
    !z
      .string()
      .datetime()
      .safeParse(String(start || "")).success
  )
    throw new BookingError("invalid", "start");
  const b = await confirmedByToken(token);
  if (b.status !== "confirmed") throw new BookingError("not_found");
  if (!(await googleStatus()).connected)
    throw new BookingError("not_configured");
  const slot = await assertFree(start, now, b);

  // The calendar is the source of truth: move it first, then the record.
  try {
    if (b.google_event_id)
      await moveEvent(b.google_event_id, {
        start: slot.start,
        end: slot.end,
        description: description({ ...b, start_at: slot.start }),
      });
    if (b.zoom_meeting_id)
      await moveZoomMeeting(b.zoom_meeting_id, {
        start: slot.start,
        duration: BOOKING.duration,
      });
  } catch (e) {
    throw new BookingError("failed", e.message);
  }

  let moved;
  try {
    moved = await updateBooking(b.id, {
      start_at: slot.start,
      end_at: slot.end,
      reminder_id: null,
    });
  } catch (e) {
    // Someone took the new time at the last moment: put the event back.
    if (b.google_event_id)
      await moveEvent(b.google_event_id, {
        start: b.start_at,
        end: b.end_at,
      }).catch(() => {});
    if (b.zoom_meeting_id)
      await moveZoomMeeting(b.zoom_meeting_id, {
        start: b.start_at,
        duration: BOOKING.duration,
      }).catch(() => {});
    if (e instanceof SlotTakenError) throw new BookingError("slot_taken");
    throw new BookingError("failed", e.message);
  }
  try {
    const reminder = await scheduleReminder(moved);
    if (reminder)
      moved = await updateBooking(moved.id, { reminder_id: reminder });
  } catch (e) {
    console.error("[booking:reminder]", e?.message || e);
  }
  await notifyBooking(moved, "rescheduled");
  return moved;
}

export async function cancel(token) {
  const b = await confirmedByToken(token);
  if (b.status === "cancelled") return b;
  const done = await updateBooking(b.id, { status: "cancelled" });
  if (b.google_event_id)
    await deleteEvent(b.google_event_id).catch((e) =>
      console.error("[booking]", e.message)
    );
  if (b.zoom_meeting_id)
    await deleteZoomMeeting(b.zoom_meeting_id).catch((e) =>
      console.error("[booking]", e.message)
    );
  await notifyBooking(done, "cancelled");
  return done;
}

/** What the manage page may show (no internal ids). */
export const publicView = (b) => ({
  status: b.status,
  type: b.type,
  start: b.start_at,
  end: b.end_at,
  name: b.guest_name,
  meetingUrl: b.status === "confirmed" ? b.meeting_url : null,
});
export { findByToken };
