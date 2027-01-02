import { BOOKING } from "./config";

const MIN = 60000;
const toMin = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

const overlaps = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && bStart < aEnd;

/** Busy ranges as [start, end] epoch ms. */
const normalize = (busy) =>
  busy.map((b) => [new Date(b.start).getTime(), new Date(b.end).getTime()]);

function clearOf(start, end, busy, cfg) {
  const pad = cfg.buffer * MIN;
  return !busy.some(([bs, be]) => overlaps(start - pad, end + pad, bs, be));
}

/**
 * Bookable slots as ISO UTC instants, from now for `days` days (capped at
 * the booking horizon), inside working hours, after the minimum notice and
 * clear of busy time plus the buffer.
 */
export function computeSlots({
  busy = [],
  now = new Date(),
  days = BOOKING.horizonDays,
  cfg = BOOKING,
} = {}) {
  const ranges = normalize(busy);
  const nowMs = new Date(now).getTime();
  const earliest = nowMs + cfg.noticeHours * 60 * MIN;
  const limit = nowMs + Math.min(days, cfg.horizonDays) * 24 * 60 * MIN;
  const off = cfg.utcOffsetMinutes * MIN;
  const dur = cfg.duration * MIN;
  const open = toMin(cfg.start);
  const close = toMin(cfg.end);

  // Midnight of "today" in the business time zone, as a UTC instant.
  const localNow = new Date(nowMs + off);
  const dayStart =
    Date.UTC(
      localNow.getUTCFullYear(),
      localNow.getUTCMonth(),
      localNow.getUTCDate()
    ) - off;

  const out = [];
  for (let d = 0; dayStart + d * 1440 * MIN <= limit; d++) {
    const midnight = dayStart + d * 1440 * MIN;
    const weekday = new Date(midnight + off).getUTCDay();
    if (!cfg.days.includes(weekday)) continue;
    for (let m = open; m + cfg.duration <= close; m += cfg.duration) {
      const start = midnight + m * MIN;
      const end = start + dur;
      if (start < earliest || start > limit) continue;
      if (!clearOf(start, end, ranges, cfg)) continue;
      out.push({
        start: new Date(start).toISOString(),
        end: new Date(end).toISOString(),
      });
    }
  }
  return out;
}

/**
 * True when this exact slot is one we would offer right now: on the grid,
 * inside hours, after the notice, within the horizon and clear of busy time.
 */
export function isSlotFree(slot, busy = [], now = new Date(), cfg = BOOKING) {
  const start = new Date(slot.start).getTime();
  if (Number.isNaN(start)) return false;
  return computeSlots({ busy, now, days: cfg.horizonDays, cfg }).some(
    (s) => new Date(s.start).getTime() === start
  );
}
