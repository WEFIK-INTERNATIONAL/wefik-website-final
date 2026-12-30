import { logView } from "@/lib/activity/log";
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
  await logView(profile, "People and apps", "/portal/admin");
  const params = await searchParams;

  let users = [];
  let apps = [];

  const supabase = await createServerSupabaseClient();
  if (supabase) {
    const [userRes, appRes] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, email, full_name, role, status, must_change_password")
        .order("created_at", { ascending: false }),
      supabase
        .from("portal_apps")
        .select("id, name, description, url, allowed_roles, sort")
        .order("sort", { ascending: true })
        .order("name", { ascending: true }),
    ]);
    users = userRes.data || [];
    apps = appRes.data || [];
  }

  // Per-person grants: { permission: { userId: true (granted) | false (removed) } }.
  let overrides = {};
  try {
    const { data } = await getSupabaseAdmin()
      .from("user_permissions")
      .select("user_id, permission_id, is_granted")
      .in("permission_id", GRANTABLE);
    for (const r of data || [])
      (overrides[r.permission_id] ??= {})[r.user_id] = r.is_granted;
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
      initialOverrides={overrides}
      initialTab={tab}
    />
  );
}
