import { describe, it, expect, vi } from "vitest";

const queries = [];
vi.mock("@/sanity/lib/client", () => ({
  readClient: {
    fetch: async (q) => (queries.push(q), q.includes("[0]") ? null : []),
  },
}));
const { getAllBlogs, getBlogBySlug, PUBLISHED } =
  await import("@/sanity/lib/queries");

describe("scheduled posts stay hidden until their time", () => {
  it("filters the list and the single post by publish time", async () => {
    await getAllBlogs();
    await getBlogBySlug("x");
    expect(PUBLISHED).toBe("defined(publishedAt) && publishedAt <= now()");
    expect(queries).toHaveLength(2);
    for (const q of queries) expect(q).toContain(PUBLISHED);
  });
});

import { planSlots } from "../../scripts/blog/schedule.mjs";

const ist = (iso) => new Date(new Date(iso).getTime() + 330 * 60000);
const istDay = (iso) => ist(iso).toISOString().slice(0, 10);
const istMinutes = (iso) =>
  ist(iso).getUTCHours() * 60 + ist(iso).getUTCMinutes();

describe("planSlots", () => {
  const slots = planSlots({ startDay: "2026-12-30", count: 40, seed: "wefik" });

  it("gives two posts per day, in order", () => {
    expect(slots).toHaveLength(40);
    const days = slots.map(istDay);
    expect(new Set(days).size).toBe(20);
    for (const d of new Set(days))
      expect(days.filter((x) => x === d)).toHaveLength(2);
    expect([...slots].sort()).toEqual(slots);
  });

  it("keeps times between 08:00 and 22:00 IST, four hours apart, varying daily", () => {
    for (const s of slots) {
      expect(istMinutes(s)).toBeGreaterThanOrEqual(8 * 60);
      expect(istMinutes(s)).toBeLessThanOrEqual(22 * 60);
    }
    const pairs = [];
    for (let i = 0; i < slots.length; i += 2) {
      expect(
        new Date(slots[i + 1]) - new Date(slots[i])
      ).toBeGreaterThanOrEqual(4 * 3600e3);
      pairs.push(`${istMinutes(slots[i])}-${istMinutes(slots[i + 1])}`);
    }
    expect(new Set(pairs).size).toBe(pairs.length);
    expect(new Set(slots.map(istMinutes)).size).toBeGreaterThan(30);
  });

  it("gives the same schedule for the same seed", () => {
    expect(
      planSlots({ startDay: "2026-12-30", count: 40, seed: "wefik" })
    ).toEqual(slots);
    expect(
      planSlots({ startDay: "2026-12-30", count: 40, seed: "other" })
    ).not.toEqual(slots);
  });
});
