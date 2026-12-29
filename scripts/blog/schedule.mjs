// Publish times for scheduled posts: two a day, at random times between
// 08:00 and 22:00 India time, at least four hours apart, different every day.
// Seeded, so the same seed always gives the same schedule.

const IST_OFFSET_MIN = 330;

function rng(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const between = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));

/** IST date ("YYYY-MM-DD") plus minutes after midnight IST, as an ISO time. */
const toIso = (day, minutes) =>
  new Date(
    Date.parse(`${day}T00:00:00Z`) + (minutes - IST_OFFSET_MIN) * 60000
  ).toISOString();

/**
 * @param {{ startDay: string, count: number, seed: string }} opts
 *   startDay: first IST day, "YYYY-MM-DD"; count: number of posts.
 * @returns {string[]} ISO times, two per day, in order.
 */
export function planSlots({ startDay, count, seed }) {
  const rand = rng(seed);
  const used = new Set();
  const out = [];
  for (let d = 0; out.length < count; d++) {
    const day = new Date(Date.parse(`${startDay}T00:00:00Z`) + d * 864e5)
      .toISOString()
      .slice(0, 10);
    let first, second;
    do {
      first = between(rand, 8 * 60, 13 * 60 + 59); // morning to early afternoon
      second = between(rand, Math.max(first + 240, 16 * 60), 22 * 60); // evening to night
    } while (used.has(`${first}-${second}`));
    used.add(`${first}-${second}`);
    out.push(toIso(day, first));
    if (out.length < count) out.push(toIso(day, second));
  }
  return out;
}

// CLI: node scripts/blog/schedule.mjs 2026-12-30 20 seed
if (import.meta.url === `file://${process.argv[1]}`) {
  const [startDay, count = "10", seed = "wefik"] = process.argv.slice(2);
  for (const s of planSlots({ startDay, count: Number(count), seed })) {
    const ist = new Date(Date.parse(s) + IST_OFFSET_MIN * 60000)
      .toISOString()
      .replace("T", " ")
      .slice(0, 16);
    console.log(`${s}  (${ist} IST)`);
  }
}
