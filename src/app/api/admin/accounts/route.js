import { NextResponse } from "next/server";
import { isPortalEnabled, requireServerPermission } from "@/lib/auth/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  PERMISSIONS,
  ROLES,
  SUPER_ADMIN_EMAIL,
  STAFF_EMAIL_DOMAIN,
  assignableRoles,
  canManageAccount,
  canResetPassword,
} from "@/lib/auth/rbac";
import { isSameOrigin } from "@/lib/auth/portal-security";
import { logActivity, cleanReason } from "@/lib/activity/log";
import { ROLE_LABELS } from "@/lib/auth/rbac";
import {
  generateTempPassword,
  normalizeEmail,
  isValidEmail,
} from "@/lib/auth/password";

export const dynamic = "force-dynamic";

const json = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

// About 100 years: Supabase has no "ban forever".
const BAN_FOREVER = "876000h";

async function guard(request, permission) {
  if (!isPortalEnabled())
    return { response: json({ error: "Not found." }, 404) };
  if (!isSameOrigin(request))
    return { response: json({ error: "Forbidden." }, 403) };
  const auth = await requireServerPermission(permission);
  if (!auth.authorized)
    return { response: json({ error: auth.error }, auth.status) };
  let admin;
  try {
    admin = getSupabaseAdmin();
  } catch {
    return { response: json({ error: "Unavailable right now." }, 503) };
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return { response: json({ error: "Invalid request." }, 400) };
  }
  return { auth, admin, body: body || {} };
}

// Create an account with a temporary password. Nothing is emailed: the
// admin hands the password over, and the person must change it at first
// sign-in.
export async function POST(request) {
  const g = await guard(request, PERMISSIONS.USERS_WRITE);
  if (g.response) return g.response;
  const { auth, admin, body } = g;

  const fullName =
    typeof body.fullName === "string" ? body.fullName.trim() : "";
  const email = normalizeEmail(body.email);
  const role = body.role;

  if (fullName.length < 2 || fullName.length > 80) {
    return json({ error: "Enter the person's full name." }, 400);
  }
  if (!isValidEmail(email) || !email.endsWith(`@${STAFF_EMAIL_DOMAIN}`)) {
    return json({ error: `Use a @${STAFF_EMAIL_DOMAIN} email address.` }, 400);
  }
  if (!assignableRoles(auth.profile.role).includes(role)) {
    return json({ error: "You can't give that role." }, 403);
  }
  if (role === ROLES.SUPER_ADMIN && email !== SUPER_ADMIN_EMAIL) {
    return json(
      { error: `Only ${SUPER_ADMIN_EMAIL} can be the super admin.` },
      403
    );
  }

  const tempPassword = generateTempPassword();
  const { data: created, error: createError } =
    await admin.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });
  if (createError || !created?.user) {
    const exists = /already|registered|exists/i.test(
      createError?.message || ""
    );
    return json(
      {
        error: exists
          ? "An account with this email already exists."
          : "Could not create the account.",
      },
      exists ? 409 : 500
    );
  }

  const profile = {
    id: created.user.id,
    email,
    full_name: fullName,
    role,
    status: "active",
    must_change_password: true,
  };
  const { error: profileError } = await admin.from("profiles").insert(profile);
  if (profileError) {
    // Don't leave a login without a profile behind.
    await admin.auth.admin.deleteUser(created.user.id);
    return json({ error: "Could not create the account." }, 500);
  }

  const why = cleanReason(body.reason);
  await logActivity({
    actor: auth.profile,
    action: "people.account_create",
    category: "people",
    summary: `Created an account for ${fullName} (${ROLE_LABELS[role] || role})`,
    target: {
      type: "account",
      id: created.user.id,
      label: `${fullName} <${email}>`,
    },
    reason: why ?? "New team member account",
    reasonSource: why ? "user" : "system",
    details: { email, role },
    request,
  });

  return json({ user: profile, tempPassword }, 201);
}

// Reset a password (super admin only), or suspend / reactivate an account.
export async function PATCH(request) {
  const g = await guard(request, PERMISSIONS.USERS_WRITE);
  if (g.response) return g.response;
  const { auth, admin, body } = g;
  const { targetUserId, action } = body;

  if (typeof targetUserId !== "string" || !targetUserId) {
    return json({ error: "Missing account." }, 400);
  }
  const { data: target } = await admin
    .from("profiles")
    .select("id, email, role, status")
    .eq("id", targetUserId)
    .maybeSingle();
  if (!target) return json({ error: "Account not found." }, 404);

  // Resets, suspensions and reactivations need a reason, kept in the log.
  const reason = cleanReason(body.reason);
  const needReason = () =>
    json({ error: "Give a short reason (at least 3 characters)." }, 400);
  const who = { type: "account", id: target.id, label: target.email };

  if (action === "reset_password") {
    if (!canResetPassword(auth.user.id, auth.profile.role, target.id)) {
      return json({ error: "Only the super admin can reset passwords." }, 403);
    }
    if (!reason) return needReason();
    const tempPassword = generateTempPassword();
    const { error } = await admin.auth.admin.updateUserById(target.id, {
      password: tempPassword,
    });
    if (error) return json({ error: "Could not reset the password." }, 500);
    await admin
      .from("profiles")
      .update({ must_change_password: true })
      .eq("id", target.id);
    await logActivity({
      actor: auth.profile,
      action: "people.password_reset",
      category: "people",
      summary: `Reset the password for ${target.email}`,
      target: who,
      reason,
      reasonSource: "user",
      details: { email: target.email },
      request,
    });
    return json({ ok: true, tempPassword });
  }

  if (action === "suspend" || action === "activate") {
    if (
      !canManageAccount(auth.user.id, auth.profile.role, target.id, target.role)
    ) {
      return json({ error: "You can't change this account." }, 403);
    }
    if (action === "suspend" && target.email === SUPER_ADMIN_EMAIL) {
      return json(
        { error: "The super admin account can't be suspended." },
        403
      );
    }
    if (!reason) return needReason();
    const status = action === "suspend" ? "suspended" : "active";
    // The ban also stops their current session from being refreshed.
    const { error: banError } = await admin.auth.admin.updateUserById(
      target.id,
      {
        ban_duration: action === "suspend" ? BAN_FOREVER : "none",
      }
    );
    if (banError) return json({ error: "Could not update the account." }, 500);
    const { error } = await admin
      .from("profiles")
      .update({ status })
      .eq("id", target.id);
    if (error) return json({ error: "Could not update the account." }, 500);
    await logActivity({
      actor: auth.profile,
      action:
        action === "suspend"
          ? "people.account_suspend"
          : "people.account_activate",
      category: "people",
      summary: `${action === "suspend" ? "Suspended" : "Reactivated"} the account of ${target.email}`,
      target: who,
      reason,
      reasonSource: "user",
      details: { email: target.email, before: target.status, after: status },
      request,
    });
    return json({ ok: true, status });
  }

  return json({ error: "Unknown action." }, 400);
}
