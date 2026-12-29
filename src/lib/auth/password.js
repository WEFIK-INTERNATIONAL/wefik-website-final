// Password rules and sign-in lockout maths for the WEFIK portal.
// Pure functions, no I/O, so they can be unit tested.

export const PASSWORD_MIN = 10;
// bcrypt, which Supabase uses, ignores everything after 72 bytes.
export const PASSWORD_MAX = 72;

const COMMON = new Set([
  "password12",
  "password123",
  "1234567890",
  "qwertyuiop",
  "wefik12345",
  "wefik@1234",
  "wefik@12345",
  "welcome123",
  "admin12345",
  "iloveyou12",
]);

/** Returns an error message, or null when the password is acceptable. */
export function validatePassword(password, email = "") {
  if (typeof password !== "string" || password.length < PASSWORD_MIN) {
    return `Use at least ${PASSWORD_MIN} characters.`;
  }
  if (new TextEncoder().encode(password).length > PASSWORD_MAX) {
    return `Use at most ${PASSWORD_MAX} characters.`;
  }
  const lower = password.toLowerCase();
  if (COMMON.has(lower) || /^(.)\1+$/.test(password)) {
    return "This password is too easy to guess.";
  }
  const local = String(email).split("@")[0].toLowerCase();
  if (local.length >= 3 && lower.includes(local)) {
    return "Don't use your email name in your password.";
  }
  return null;
}

// No look-alike characters (0/O, 1/l/I), so it can be read out or typed
// from WhatsApp without mistakes.
const ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** A random temporary password, e.g. "Kp7w-ZmQ3-rT9x-Hn4c". */
export function generateTempPassword() {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  // 256 is not a multiple of 54, so reject values that would bias the pick.
  const limit = 256 - (256 % ALPHABET.length);
  let out = "";
  let i = 0;
  while (out.length < 16) {
    if (i >= bytes.length) {
      globalThis.crypto.getRandomValues(bytes);
      i = 0;
    }
    const b = bytes[i++];
    if (b < limit) out += ALPHABET[b % ALPHABET.length];
  }
  return out.match(/.{4}/g).join("-");
}

export const LOCKOUT_RULES = {
  // Per account: 5 wrong passwords in 15 minutes locks it for 15 minutes.
  account: { max: 5, windowMs: 15 * 60 * 1000 },
  // Per account, slower attacks: 15 wrong in a day locks it for the day.
  accountDaily: { max: 15, windowMs: 24 * 60 * 60 * 1000 },
  // Per network address, across all accounts.
  ip: { max: 30, windowMs: 15 * 60 * 1000 },
};

/**
 * Given failed-attempt times (ms, any order) and the time of the last
 * successful sign-in (ms or null), returns how many seconds the caller must
 * wait, or 0 if they may try now. Failures before the last success are
 * forgiven.
 */
export function lockoutSeconds(
  failures,
  rule,
  now = Date.now(),
  lastSuccess = null
) {
  const recent = failures
    .filter(
      (t) => t > now - rule.windowMs && (lastSuccess == null || t > lastSuccess)
    )
    .sort((a, b) => b - a);
  if (recent.length < rule.max) return 0;
  // Locked until the oldest of the counted failures leaves the window.
  const unlockAt = recent[rule.max - 1] + rule.windowMs;
  return Math.max(0, Math.ceil((unlockAt - now) / 1000));
}

export function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isValidEmail(email) {
  return (
    typeof email === "string" &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  );
}
