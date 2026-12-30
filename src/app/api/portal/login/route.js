import { NextResponse } from "next/server";
import { isPortalEnabled, createServerSupabaseClient } from "@/lib/auth/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  clientIp,
  isSameOrigin,
  loginLockout,
  recordLoginAttempt,
  GENERIC_LOGIN_ERROR,
  retryMessage,
} from "@/lib/auth/portal-security";
import { normalizeEmail, isValidEmail } from "@/lib/auth/password";
import { logActivity } from "@/lib/activity/log";

export const dynamic = "force-dynamic";

const json = (body, status = 200, headers = {}) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });

// Sign-in goes through the server, never straight from the browser to
// Supabase, so every attempt is counted and limited here.
export async function POST(request) {
  if (!isPortalEnabled()) return json({ error: "Not found." }, 404);
  if (!isSameOrigin(request)) return json({ error: "Forbidden." }, 403);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: GENERIC_LOGIN_ERROR }, 400);
  }
  const email = normalizeEmail(body?.email);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!isValidEmail(email) || !password || password.length > 200) {
    return json({ error: GENERIC_LOGIN_ERROR }, 400);
  }

  let admin;
  let supabase;
  try {
    admin = getSupabaseAdmin();
    supabase = await createServerSupabaseClient();
  } catch {
    admin = null;
  }
  if (!admin || !supabase) {
    return json({ error: "Sign-in is unavailable right now." }, 503);
  }

  const ip = clientIp(request);
  let wait;
  try {
    wait = await loginLockout(admin, email, ip);
  } catch {
    // Fail closed: if attempts can't be counted, nobody signs in.
    return json({ error: "Sign-in is unavailable right now." }, 503);
  }
  if (wait > 0) {
    await logActivity({
      actor: null,
      action: "auth.sign_in_blocked",
      category: "auth",
      summary: `Sign-in blocked for ${email} after too many failed attempts`,
      target: { type: "account", id: email, label: email },
      outcome: "denied",
      reason: "Too many failed attempts",
      details: { retry_after_seconds: wait },
      request,
    });
    return json({ error: retryMessage(wait) }, 429, {
      "Retry-After": String(wait),
    });
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  const user = data?.user;

  let profile = null;
  if (!error && user) {
    const res = await admin
      .from("profiles")
      .select("id, email, full_name, role, status, must_change_password")
      .eq("id", user.id)
      .maybeSingle();
    profile = res.data;
  }

  // Wrong password, no WEFIK profile, or a suspended account all look the
  // same from outside, so nobody can learn which emails exist.
  if (error || !user || !profile || profile.status !== "active") {
    if (user) await supabase.auth.signOut();
    await recordLoginAttempt(admin, email, ip, false);
    await logActivity({
      actor: null,
      action: "auth.sign_in_failed",
      category: "auth",
      summary: `Failed sign-in attempt for ${email}`,
      target: { type: "account", id: email, label: email },
      outcome: "failed",
      reason:
        profile && profile.status !== "active"
          ? "Account is suspended"
          : "Wrong email or password",
      request,
    });
    return json({ error: GENERIC_LOGIN_ERROR }, 401);
  }

  await recordLoginAttempt(admin, email, ip, true);
  await logActivity({
    actor: profile,
    action: "auth.sign_in",
    category: "auth",
    summary: "Signed in to the portal",
    target: { type: "account", id: user.id, label: profile.email },
    reason: "Signed in with email and password",
    request,
  });

  return json({
    ok: true,
    mustChangePassword: Boolean(profile.must_change_password),
  });
}
