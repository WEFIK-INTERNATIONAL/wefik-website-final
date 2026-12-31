import { NextResponse, after } from "next/server";
import { isPortalEnabled } from "@/lib/auth/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { clientIp, isSameOrigin } from "@/lib/auth/portal-security";
import { normalizeEmail, isValidEmail } from "@/lib/auth/password";
import { resetLink, sendResetEmail } from "@/lib/auth/reset-email";
import { logActivity } from "@/lib/activity/log";

export const dynamic = "force-dynamic";

const json = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_EMAIL = 3;
const MAX_PER_IP = 10;

// Requests are counted in the activity log, which every request writes to.
async function tooMany(admin, email, ip) {
  const since = new Date(Date.now() - WINDOW_MS).toISOString();
  const recent = (column, value, max) =>
    admin
      .from("activity_log")
      .select("id")
      .eq("action", "auth.reset_request")
      .eq(column, value)
      .gte("occurred_at", since)
      .limit(max);
  const [byEmail, byIp] = await Promise.all([
    recent("target_id", email, MAX_PER_EMAIL),
    recent("ip_address", ip, MAX_PER_IP),
  ]);
  if (byEmail.error || byIp.error) throw new Error("limit lookup failed");
  return byEmail.data.length >= MAX_PER_EMAIL || byIp.data.length >= MAX_PER_IP;
}

async function process(admin, email, ip, request) {
  if (await tooMany(admin, email, ip)) return;
  const { data: profile } = await admin
    .from("profiles")
    .select("id, email, full_name, role, status")
    .eq("email", email)
    .maybeSingle();

  let outcome = "denied";
  let reason = profile ? "Account is suspended" : "No account with this email";
  if (profile?.status === "active") {
    try {
      const { data, error } = await admin.auth.admin.generateLink({
        type: "recovery",
        email,
      });
      if (error) throw new Error(error.message);
      await sendResetEmail({
        to: email,
        name: profile.full_name,
        link: resetLink(email, data.properties.hashed_token),
      });
      outcome = "success";
      reason = "Reset link emailed from info@wefik.in";
    } catch (err) {
      console.error("[portal:forgot]", err?.message || err);
      outcome = "failed";
      reason = "The reset email could not be sent";
    }
  }
  await logActivity({
    actor: null,
    action: "auth.reset_request",
    category: "auth",
    summary: `Password reset requested for ${email}`,
    target: { type: "account", id: email, label: email },
    outcome,
    reason,
    request,
  });
}

// "Forgot password": emails a one-time link. The answer is always the same
// and is sent before any lookup, so nobody can learn which emails exist.
export async function POST(request) {
  if (!isPortalEnabled()) return json({ error: "Not found." }, 404);
  if (!isSameOrigin(request)) return json({ error: "Forbidden." }, 403);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  const email = normalizeEmail(body?.email);
  if (!isValidEmail(email)) {
    return json({ error: "Enter your work email." }, 400);
  }
  let admin;
  try {
    admin = getSupabaseAdmin();
  } catch {
    return json({ error: "Unavailable right now." }, 503);
  }

  after(() =>
    process(admin, email, clientIp(request), request).catch((err) =>
      console.error("[portal:forgot]", err?.message || err)
    )
  );
  return json({ ok: true });
}
