import { NextResponse } from "next/server";
import { requireServerPermission } from "@/lib/auth/server";
import { PERMISSIONS, ROLES, ROLE_LABELS } from "@/lib/auth/rbac";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  canGrant,
  canRevoke,
  isProtected,
  LEVEL_LABELS,
} from "@/lib/activity/access";
import { logActivity, cleanReason } from "@/lib/activity/log";

export const dynamic = "force-dynamic";
const fail = (status, error) => NextResponse.json({ error }, { status });

async function guard() {
  const check = await requireServerPermission(PERMISSIONS.USERS_ROLES);
  if (!check.authorized) return { response: fail(check.status, check.error) };
  return { check, db: getSupabaseAdmin() };
}

const scopeLabel = (g, people) =>
  g.scope_type === "role"
    ? `everyone with the ${ROLE_LABELS[g.scope_value] || g.scope_value} role`
    : people[g.scope_value]?.full_name || "a person";

// Grants this admin can see: the super admin sees all; admins see grants
// over non-admin scopes only.
export async function GET() {
  const g = await guard();
  if (g.response) return g.response;
  const [{ data: grants }, { data: profiles }] = await Promise.all([
    g.db
      .from("activity_access_grants")
      .select("*")
      .is("revoked_at", null)
      .order("created_at", { ascending: false }),
    g.db.from("profiles").select("id, full_name, email, role"),
  ]);
  const people = Object.fromEntries((profiles ?? []).map((p) => [p.id, p]));
  const visible = (grants ?? []).filter((x) => {
    if (g.check.profile.role === ROLES.SUPER_ADMIN) return true;
    const scopeRole =
      x.scope_type === "role" ? x.scope_value : people[x.scope_value]?.role;
    return !isProtected(scopeRole);
  });
  return NextResponse.json({
    grants: visible.map((x) => ({
      ...x,
      viewer: people[x.viewer_id]
        ? {
            id: x.viewer_id,
            name: people[x.viewer_id].full_name,
            email: people[x.viewer_id].email,
          }
        : null,
      scope_label: scopeLabel(x, people),
      granted_by_name: people[x.granted_by]?.full_name ?? null,
    })),
  });
}

// POST { viewerId, scopeType, scopeValue, level, expiresAt?, reason }
export async function POST(request) {
  const g = await guard();
  if (g.response) return g.response;
  const b = await request.json().catch(() => ({}));
  const reason = cleanReason(b.reason);
  if (!reason)
    return fail(400, "Give a reason for this access (at least 3 characters).");

  const { data: viewer } = await g.db
    .from("profiles")
    .select("id, full_name, email, role")
    .eq("id", b.viewerId ?? "")
    .maybeSingle();
  if (!viewer) return fail(404, "Person not found.");
  let scope = { type: b.scopeType, value: b.scopeValue };
  let scopeName;
  if (b.scopeType === "user") {
    const { data: t } = await g.db
      .from("profiles")
      .select("id, full_name, role")
      .eq("id", b.scopeValue ?? "")
      .maybeSingle();
    if (!t) return fail(404, "Person not found.");
    scope = { ...scope, role: t.role };
    scopeName = t.full_name;
  } else if (b.scopeType === "role") {
    scopeName = `everyone with the ${ROLE_LABELS[b.scopeValue] || b.scopeValue} role`;
  } else return fail(400, "Choose whose activity.");

  const ok = canGrant(g.check.profile, viewer, scope, b.level);
  if (ok.error) return fail(403, ok.error);
  let expires = null;
  if (b.expiresAt) {
    const t = Date.parse(b.expiresAt);
    if (Number.isNaN(t) || t <= Date.now())
      return fail(400, "Pick an expiry date in the future.");
    expires = new Date(t).toISOString();
  }

  const { data, error } = await g.db
    .from("activity_access_grants")
    .insert({
      viewer_id: viewer.id,
      scope_type: scope.type,
      scope_value: scope.value,
      level: b.level,
      reason,
      granted_by: g.check.user.id,
      expires_at: expires,
    })
    .select("*")
    .single();
  if (error) return fail(500, "Couldn't save the access.");

  await logActivity({
    actor: g.check.profile,
    action: "activity.access_grant",
    category: "permissions",
    summary: `Let ${viewer.full_name} see the activity of ${scopeName} (${b.level})`,
    target: { type: "account", id: viewer.id, label: viewer.email },
    reason,
    reasonSource: "user",
    details: {
      grant_id: data.id,
      scope,
      level: b.level,
      level_label: LEVEL_LABELS[b.level],
      expires_at: expires,
    },
    request,
  });
  return NextResponse.json({ grant: data }, { status: 201 });
}

// DELETE { id, reason }
export async function DELETE(request) {
  const g = await guard();
  if (g.response) return g.response;
  const b = await request.json().catch(() => ({}));
  const reason = cleanReason(b.reason);
  if (!reason) return fail(400, "Give a reason for removing this access.");
  const { data: grant } = await g.db
    .from("activity_access_grants")
    .select("*")
    .eq("id", b.id ?? "")
    .is("revoked_at", null)
    .maybeSingle();
  if (!grant) return fail(404, "Access not found.");
  let scopeRole = null;
  if (grant.scope_type === "user") {
    const { data: t } = await g.db
      .from("profiles")
      .select("role")
      .eq("id", grant.scope_value)
      .maybeSingle();
    scopeRole = t?.role;
  }
  if (!canRevoke(g.check.profile, grant, scopeRole))
    return fail(
      403,
      "Only the super admin can remove access to admins' activity."
    );
  const { error } = await g.db
    .from("activity_access_grants")
    .update({
      revoked_at: new Date().toISOString(),
      revoked_by: g.check.user.id,
    })
    .eq("id", grant.id);
  if (error) return fail(500, "Couldn't remove the access.");
  await logActivity({
    actor: g.check.profile,
    action: "activity.access_revoke",
    category: "permissions",
    summary: "Removed someone's access to activity",
    target: { type: "grant", id: grant.id },
    reason,
    reasonSource: "user",
    details: { grant },
    request,
  });
  return NextResponse.json({ ok: true });
}
