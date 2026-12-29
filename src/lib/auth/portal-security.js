import "server-only";
import { createHash } from "node:crypto";
import { LOCKOUT_RULES, lockoutSeconds } from "./password";

/** The caller's IP as Vercel reports it. */
export function clientIp(request) {
  const real = request.headers.get("x-real-ip");
  if (real) return real.trim();
  const fwd = request.headers.get("x-forwarded-for");
  return fwd ? fwd.split(",")[0].trim() : "unknown";
}

/**
 * Blocks cross-site form posts: a state-changing request must come from a
 * page on the same host.
 */
export function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const host =
      request.headers.get("x-forwarded-host") || request.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/**
 * Seconds the caller must wait before another sign-in attempt for this email
 * from this IP, or 0. Reads only with the service-role client.
 */
export async function loginLockout(admin, email, ip, now = Date.now()) {
  const since = new Date(
    now - LOCKOUT_RULES.accountDaily.windowMs
  ).toISOString();
  const ipSince = new Date(now - LOCKOUT_RULES.ip.windowMs).toISOString();

  const [byEmail, byIp] = await Promise.all([
    admin
      .from("login_attempts")
      .select("success, created_at")
      .eq("email", email)
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(100),
    admin
      .from("login_attempts")
      .select("created_at")
      .eq("ip", ip)
      .eq("success", false)
      .gte("created_at", ipSince)
      .limit(100),
  ]);
  if (byEmail.error || byIp.error) throw new Error("lockout lookup failed");

  const rows = byEmail.data || [];
  const lastSuccessRow = rows.find((r) => r.success);
  const lastSuccess = lastSuccessRow
    ? Date.parse(lastSuccessRow.created_at)
    : null;
  const fails = rows
    .filter((r) => !r.success)
    .map((r) => Date.parse(r.created_at));
  const ipFails = (byIp.data || []).map((r) => Date.parse(r.created_at));

  return Math.max(
    lockoutSeconds(fails, LOCKOUT_RULES.account, now, lastSuccess),
    lockoutSeconds(fails, LOCKOUT_RULES.accountDaily, now, lastSuccess),
    lockoutSeconds(ipFails, LOCKOUT_RULES.ip, now)
  );
}

export async function recordLoginAttempt(admin, email, ip, success) {
  await admin.from("login_attempts").insert({ email, ip, success });
  if (success) {
    // Keep the table small: drop rows older than 30 days.
    const cutoff = new Date(
      Date.now() - 30 * 24 * 60 * 60 * 1000
    ).toISOString();
    await admin.from("login_attempts").delete().lt("created_at", cutoff);
  }
}

export async function writeAudit(admin, row) {
  const { error } = await admin.from("audit_logs").insert(row);
  return !error;
}

/**
 * Checks a password against the Have I Been Pwned list without sending it:
 * only the first five characters of its SHA-1 leave the server. If the
 * service can't be reached in time, the password is allowed.
 */
export async function isLeakedPassword(password) {
  const hash = createHash("sha1").update(password).digest("hex").toUpperCase();
  const prefix = hash.slice(0, 5);
  const suffix = hash.slice(5);
  try {
    const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: { "Add-Padding": "true" },
      signal: AbortSignal.timeout(2500),
      cache: "no-store",
    });
    if (!res.ok) return false;
    const body = await res.text();
    return body.split("\n").some((line) => {
      const [s, count] = line.trim().split(":");
      return s === suffix && Number(count) > 0;
    });
  } catch {
    return false;
  }
}

export const GENERIC_LOGIN_ERROR = "Email or password is wrong.";

export function retryMessage(seconds) {
  const minutes = Math.ceil(seconds / 60);
  return `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`;
}
