import { NextResponse } from "next/server";
import { isPortalEnabled, requireServerPermission } from "@/lib/auth/server";
import { PERMISSIONS, GRANTABLE, canGrantPermission } from "@/lib/auth/rbac";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { logActivity, cleanReason } from "@/lib/activity/log";

export const dynamic = "force-dynamic";
const fail = (status, error) => NextResponse.json({ error }, { status });
const GRANT_NAMES = {
  [PERMISSIONS.PROSPECTS_EDIT]: "Lead Sheet editing",
  [PERMISSIONS.CAREERS_DELETE]: "candidate deletion",
  [PERMISSIONS.DOCUMENTS]: "access to Documents",
};

// GET: every person's per-person grants. PUT { userId, permission, state }:
// state "grant", "revoke" or "default" (back to what their role gives).
export async function GET() {
  if (!isPortalEnabled()) return fail(404, "Not found.");
  const check = await requireServerPermission(PERMISSIONS.USERS_ROLES);
  if (!check.authorized) return fail(check.status, check.error);
  const { data, error } = await getSupabaseAdmin()
    .from("user_permissions")
    .select("user_id, permission_id, is_granted")
    .in("permission_id", GRANTABLE);
  if (error) return fail(500, "Couldn't load permissions.");
  return NextResponse.json({ overrides: data });
}

export async function PUT(request) {
  if (!isPortalEnabled()) return fail(404, "Not found.");
  const check = await requireServerPermission(PERMISSIONS.USERS_ROLES);
  if (!check.authorized) return fail(check.status, check.error);

  const {
    userId,
    permission,
    state,
    reason: rawReason,
  } = await request.json().catch(() => ({}));
  const reason = cleanReason(rawReason);
  if (!reason) return fail(400, "Give a short reason (at least 3 characters).");
  if (
    typeof userId !== "string" ||
    !["grant", "revoke", "default"].includes(state)
  )
    return fail(400, "Invalid request.");

  const db = getSupabaseAdmin();
  const { data: target } = await db
    .from("profiles")
    .select("id, role, full_name")
    .eq("id", userId)
    .maybeSingle();
  if (!target) return fail(404, "Person not found.");
  if (
    !canGrantPermission(
      check.user.id,
      check.profile.role,
      target.id,
      target.role,
      permission
    )
  ) {
    return fail(403, "You can't change this permission for that person.");
  }

  const res =
    state === "default"
      ? await db
          .from("user_permissions")
          .delete()
          .eq("user_id", userId)
          .eq("permission_id", permission)
      : await db.from("user_permissions").upsert(
          {
            user_id: userId,
            permission_id: permission,
            is_granted: state === "grant",
          },
          { onConflict: "user_id,permission_id" }
        );
  if (res.error) return fail(500, "Couldn't save the permission.");

  await logActivity({
    actor: check.profile,

    action: "permissions.change",

    category: "permissions",

    summary: `${state === "grant" ? "Gave" : state === "revoke" ? "Removed" : "Reset to role default"} ${GRANT_NAMES[permission]} for ${target.full_name}`,

    target: { type: "account", id: userId, label: target.full_name },

    reason,

    reasonSource: "user",

    details: { permission, state },

    request,
  });
  return NextResponse.json({ ok: true });
}
