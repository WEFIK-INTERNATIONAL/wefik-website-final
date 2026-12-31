import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isPortalEnabled } from "@/lib/auth/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  clientIp,
  isSameOrigin,
  isLeakedPassword,
  recordLoginAttempt,
} from "@/lib/auth/portal-security";
import {
  normalizeEmail,
  isValidEmail,
  validatePassword,
} from "@/lib/auth/password";
import { checkRateLimit } from "@/lib/ai/ratelimit";
import { logActivity } from "@/lib/activity/log";

export const dynamic = "force-dynamic";

const json = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

const BAD_LINK =
  "This reset link is invalid or has expired. Ask for a new one from the sign-in page.";

// Sets a new password from an emailed link. The password is checked first,
// because checking the link uses it up.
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
  const token = typeof body?.token === "string" ? body.token : "";
  const password =
    typeof body?.newPassword === "string" ? body.newPassword : "";
  if (!isValidEmail(email) || !token || token.length > 200) {
    return json({ error: BAD_LINK, badLink: true }, 400);
  }
  const problem = validatePassword(password, email);
  if (problem) return json({ error: problem }, 400);

  const ip = clientIp(request);
  if (!(await checkRateLimit("portal-reset", ip)).success) {
    return json({ error: "Too many attempts. Try again in a minute." }, 429);
  }
  let admin;
  try {
    admin = getSupabaseAdmin();
  } catch {
    return json({ error: "Unavailable right now." }, 503);
  }
  if (await isLeakedPassword(password)) {
    return json(
      { error: "This password has appeared in a data breach. Choose another." },
      400
    );
  }

  // A throwaway client, so this browser isn't signed in by the link itself.
  const verifier = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
  const { data, error } = await verifier.auth.verifyOtp({
    type: "recovery",
    token_hash: token,
  });
  const user = data?.user;
  let profile = null;
  if (!error && user?.email?.toLowerCase() === email) {
    const res = await admin
      .from("profiles")
      .select("id, email, full_name, role, status")
      .eq("id", user.id)
      .maybeSingle();
    profile = res.data;
  }
  if (!profile || profile.status !== "active") {
    return json({ error: BAD_LINK, badLink: true }, 400);
  }

  const { error: updateError } = await admin.auth.admin.updateUserById(
    user.id,
    { password }
  );
  if (updateError) {
    return json(
      { error: "Could not save the password. Ask for a new link." },
      500
    );
  }
  // Signs the account out everywhere, in case someone else had got in.
  await verifier.auth.signOut({ scope: "global" }).catch(() => {});
  await admin
    .from("profiles")
    .update({ must_change_password: false })
    .eq("id", user.id);
  // Clears a sign-in lock left by the forgotten password.
  await recordLoginAttempt(admin, email, ip, true);
  await logActivity({
    actor: profile,
    action: "auth.password_reset",
    category: "auth",
    summary: "Set a new password from an emailed link",
    target: { type: "account", id: user.id, label: profile.email },
    reason: "Forgot the old password",
    request,
  });
  return json({ ok: true });
}
