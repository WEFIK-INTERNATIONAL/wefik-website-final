import "server-only";
import { Client, Receiver } from "@upstash/qstash";
import { siteUrl } from "./admin";

// One delayed message per booking, delivered about an hour before the call
// (QStash free tier). Without QSTASH_TOKEN, the calendar invite's own
// reminder is the only one.
const env = (k) => process.env[k]?.trim() || "";
export const MAX_DELAY_MS = 7 * 24 * 3600 * 1000 - 3600 * 1000;
export const remindersOn = () => Boolean(env("QSTASH_TOKEN"));

export async function scheduleReminder(b) {
  if (!remindersOn()) return null;
  const at = Math.floor(new Date(b.start_at).getTime() / 1000) - 3600;
  if (at * 1000 < Date.now() + 5 * 60000) return null; // too close to bother
  // QStash's free plan delays messages by at most 7 days; calls further out
  // are queued by the daily /api/cron/booking-reminders run.
  if (at * 1000 > Date.now() + MAX_DELAY_MS) return null;
  try {
    const client = new Client({ token: env("QSTASH_TOKEN") });
    const res = await client.publishJSON({
      url: `${siteUrl()}/api/booking/remind`,
      body: { id: b.id, start: b.start_at },
      notBefore: at,
    });
    return res?.messageId || null;
  } catch (e) {
    console.error("[booking:reminder]", e?.message || e);
    return null;
  }
}

/** Verifies a QStash delivery; false when signing keys are missing. */
export async function verifyReminder(signature, body) {
  const current = env("QSTASH_CURRENT_SIGNING_KEY");
  const next = env("QSTASH_NEXT_SIGNING_KEY");
  if (!current || !next || !signature) return false;
  try {
    return await new Receiver({
      currentSigningKey: current,
      nextSigningKey: next,
    }).verify({ signature, body });
  } catch {
    return false;
  }
}

/** A reminder is stale when the booking moved or was cancelled since. */
export const isStale = (b, payload) =>
  !b ||
  b.status !== "confirmed" ||
  new Date(b.start_at).getTime() !== new Date(payload.start).getTime();
