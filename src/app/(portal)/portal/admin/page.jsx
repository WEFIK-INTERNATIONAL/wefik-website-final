import { requirePortalPage, createServerSupabaseClient } from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";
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

  const tab = ["people", "apps", "audit"].includes(params?.tab) ? params.tab : "people";

  return (
    <AdminClient
      currentUser={profile}
      initialUsers={users}
      initialApps={apps}
      initialAuditLogs={auditLogs}
      initialTab={tab}
    />
  );
}
