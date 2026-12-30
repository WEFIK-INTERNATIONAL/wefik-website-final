import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  isPortalEnabled,
  getServerUser,
  createServerSupabaseClient,
} from "@/lib/auth/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  clientIp,
  isSameOrigin,
  loginLockout,
  recordLoginAttempt,
  isLeakedPassword,
  retryMessage,
} from "@/lib/auth/portal-security";
import { validatePassword } from "@/lib/auth/password";
import { logActivity } from "@/lib/activity/log";

export const dynamic = "force-dynamic";

const json = (body, status = 200, headers = {}) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });

// A signed-in person changes their own password. They must type the current
// one (their temporary one, the first time), which counts towards the same
// attempt limits as signing in.
export async function POST(request) {
  if (!isPortalEnabled()) return json({ error: "Not found." }, 404);
  if (!isSameOrigin(request)) return json({ error: "Forbidden." }, 403);

  const { user, profile } = await getServerUser();
  if (!user || !profile || profile.status !== "active") {
    return json({ error: "Sign in again." }, 401);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  const current =
    typeof body?.currentPassword === "string" ? body.currentPassword : "";
  const next = typeof body?.newPassword === "string" ? body.newPassword : "";
  if (!current || current.length > 200) {
    return json({ error: "Enter your current password." }, 400);
  }

  const problem = validatePassword(next, user.email);
  if (problem) return json({ error: problem }, 400);
  if (next === current) {
    return json(
      { error: "Choose a password different from the current one." },
      400
    );
  }

  let admin;
  try {
    admin = getSupabaseAdmin();
  } catch {
    return json({ error: "Unavailable right now." }, 503);
  }

  const email = user.email.toLowerCase();
  const ip = clientIp(request);
  let wait;
  try {
    wait = await loginLockout(admin, email, ip);
  } catch {
    return json({ error: "Unavailable right now." }, 503);
  }
  if (wait > 0) {
    return json({ error: retryMessage(wait) }, 429, {
      "Retry-After": String(wait),
    });
  }

  // Check the current password on a throwaway client, so the person's own
  // session cookies are left alone.
  const verifier = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
  const { error: verifyError } = await verifier.auth.signInWithPassword({
    email,
    password: current,
  });
  if (verifyError) {
    await recordLoginAttempt(admin, email, ip, false);
    return json({ error: "Your current password is wrong." }, 401);
  }
  await verifier.auth.signOut({ scope: "local" }).catch(() => {});

  if (await isLeakedPassword(next)) {
    return json(
      { error: "This password has appeared in a data breach. Choose another." },
      400
    );
  }

  const { error: updateError } = await admin.auth.admin.updateUserById(
    user.id,
    {
      password: next,
    }
  );
  if (updateError) return json({ error: "Could not save the password." }, 500);

  await admin
    .from("profiles")
    .update({ must_change_password: false })
    .eq("id", user.id);

  // Changing the password ends the person's sessions, so sign them straight
  // back in with the new one. Otherwise the next page would bounce them to
  // the sign-in screen.
  const session = await createServerSupabaseClient();
  await session?.auth
    .signInWithPassword({ email, password: next })
    .catch(() => {});
  await logActivity({
    actor: profile,
    action: "auth.password_change",
    category: "auth",
    summary: "Changed their own password",
    target: { type: "account", id: user.id, label: profile.email },
    reason: profile.must_change_password
      ? "Replaced a temporary password, as required"
      : "Chose a new password",
    request,
  });

  return json({ ok: true });
}
