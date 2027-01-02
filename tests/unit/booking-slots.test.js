import { describe, it, expect } from "vitest";
import { computeSlots, isSlotFree } from "@/lib/booking/slots";
import { BOOKING } from "@/lib/booking/config";

// Monday 5 Jan 2027, 08:00 IST = 02:30 UTC
const MON_8AM_IST = new Date("2027-01-05T02:30:00Z");
const ist = (iso) =>
  new Date(iso).toLocaleString("en-GB", {
    timeZone: "Asia/Kolkata",
    hour12: false,
  });

describe("booking defaults", () => {
  it("match the approved design", () => {
    expect(BOOKING).toMatchObject({
      timeZone: "Asia/Kolkata",
      duration: 30,
      days: [1, 2, 3, 4, 5],
      start: "10:00",
      end: "19:00",
      noticeHours: 4,
      horizonDays: 30,
      buffer: 15,
    });
  });
});

describe("computeSlots", () => {
  const slots = computeSlots({ busy: [], now: MON_8AM_IST, days: 1 });

  it("offers 30-minute slots inside working hours, after the notice", () => {
    // 08:00 + 4 h notice => first slot 12:00; last slot 18:30
    expect(ist(slots[0].start)).toContain("12:00");
    expect(ist(slots.at(-1).start)).toContain("18:30");
    expect(slots).toHaveLength(14);
    const mins = (new Date(slots[0].end) - new Date(slots[0].start)) / 60000;
    expect(mins).toBe(30);
  });

  it("returns ISO UTC instants", () => {
    expect(slots[0].start).toBe("2027-01-05T06:30:00.000Z");
  });

  it("skips weekends and stops at the horizon", () => {
    const week = computeSlots({ busy: [], now: MON_8AM_IST, days: 7 });
    const dayNames = new Set(
      week.map((s) =>
        new Date(s.start).toLocaleDateString("en-GB", {
          weekday: "short",
          timeZone: "Asia/Kolkata",
        })
      )
    );
    expect(dayNames.has("Mon")).toBe(true);
    expect(dayNames.has("Sat")).toBe(false);
    expect(dayNames.has("Sun")).toBe(false);
    const far = computeSlots({ busy: [], now: MON_8AM_IST, days: 400 });
    const last = new Date(far.at(-1).start);
    expect(last - MON_8AM_IST).toBeLessThanOrEqual(31 * 86400000);
  });

  it("removes slots that overlap busy time, with a 15-minute buffer", () => {
    // busy 14:00-15:00 IST => 13:30 (ends 14:00, needs buffer) and 14:00, 14:30 gone; 15:00 too (buffer); 15:30 ok
    const busy = [
      { start: "2027-01-05T08:30:00Z", end: "2027-01-05T09:30:00Z" },
    ];
    const s = computeSlots({ busy, now: MON_8AM_IST, days: 1 }).map((x) =>
      ist(x.start).slice(-8, -3)
    );
    expect(s).not.toContain("13:30");
    expect(s).not.toContain("14:00");
    expect(s).not.toContain("14:30");
    expect(s).not.toContain("15:00");
    expect(s).toContain("13:00");
    expect(s).toContain("15:30");
  });
});

describe("isSlotFree", () => {
  const slot = {
    start: "2027-01-05T06:30:00.000Z",
    end: "2027-01-05T07:00:00.000Z",
  };
  it("is true with no busy time and false when a booking overlaps", () => {
    expect(isSlotFree(slot, [], MON_8AM_IST)).toBe(true);
    expect(
      isSlotFree(
        slot,
        [{ start: "2027-01-05T06:45:00Z", end: "2027-01-05T07:15:00Z" }],
        MON_8AM_IST
      )
    ).toBe(false);
  });
  it("refuses slots that are not on the offered grid or too soon", () => {
    expect(
      isSlotFree(
        { start: "2027-01-05T06:40:00.000Z", end: "2027-01-05T07:10:00.000Z" },
        [],
        MON_8AM_IST
      )
    ).toBe(false);
    expect(
      isSlotFree(
        { start: "2027-01-05T03:30:00.000Z", end: "2027-01-05T04:00:00.000Z" },
        [],
        MON_8AM_IST
      )
    ).toBe(false);
  });
});
