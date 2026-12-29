import { NextResponse } from "next/server";
import { isPortalEnabled, requireServerPermission } from "@/lib/auth/server";
import { PERMISSIONS, GRANTABLE, canGrantPermission } from "@/lib/auth/rbac";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { audit } from "@/lib/prospects/audit";

export const dynamic = "force-dynamic";
const fail = (status, error) => NextResponse.json({ error }, { status });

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

  const { userId, permission, state } = await request.json().catch(() => ({}));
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
      : await db
          .from("user_permissions")
          .upsert(
            {
              user_id: userId,
              permission_id: permission,
              is_granted: state === "grant",
            },
            { onConflict: "user_id,permission_id" }
          );
  if (res.error) return fail(500, "Couldn't save the permission.");

  await audit(
    check.user.id,
    "permissions.change",
    userId,
    { permission, state, name: target.full_name },
    request.headers.get("x-forwarded-for")?.split(",")[0]
  );
  return NextResponse.json({ ok: true });
}
