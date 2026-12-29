import {
  requirePortalPage,
  createServerSupabaseClient,
} from "@/lib/auth/server";
import { PERMISSIONS, GRANTABLE } from "@/lib/auth/rbac";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import AdminClient from "./AdminClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "People and apps" };

export default async function AdminAccessPage({ searchParams }) {
  const { profile } = await requirePortalPage(PERMISSIONS.USERS_ROLES);
  const params = await searchParams;

  let users = [];
  let apps = [];
  let auditLogs = [];

  const supabase = await createServerSupabaseClient();
  if (supabase) {
    const [userRes, appRes, auditRes] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, email, full_name, role, status, must_change_password")
        .order("created_at", { ascending: false }),
      supabase
        .from("portal_apps")
        .select("id, name, description, url, allowed_roles, sort")
        .order("sort", { ascending: true })
        .order("name", { ascending: true }),
      supabase
        .from("audit_logs")
        .select("id, actor_id, action, target_id, details, created_at")
        .order("created_at", { ascending: false })
        .limit(200),
    ]);
    users = userRes.data || [];
    apps = appRes.data || [];
    auditLogs = auditRes.data || [];
  }

  // Per-person Lead Sheet edit grants: { userId: true (granted) | false (removed) }.
  let overrides = {};
  try {
    const { data } = await getSupabaseAdmin()
      .from("user_permissions")
      .select("user_id, permission_id, is_granted")
      .in("permission_id", GRANTABLE);
    for (const r of data || []) overrides[r.user_id] = r.is_granted;
  } catch {
    overrides = {};
  }

  const tab = ["people", "apps", "audit"].includes(params?.tab)
    ? params.tab
    : "people";

  return (
    <AdminClient
      currentUser={profile}
      initialUsers={users}
      initialApps={apps}
      initialAuditLogs={auditLogs}
      initialOverrides={overrides}
      initialTab={tab}
    />
  );
}
