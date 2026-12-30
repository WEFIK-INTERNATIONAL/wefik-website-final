import {
  requirePortalPage,
  createServerSupabaseClient,
  getPermissionOverrides,
} from "@/lib/auth/server";
import { PERMISSIONS, hasPermission } from "@/lib/auth/rbac";
import PortalClient from "./PortalClient";
import { viewerGrants } from "@/lib/activity/query";
import { ROLES } from "@/lib/auth/rbac";

export const dynamic = "force-dynamic";

export default async function PortalDashboardPage() {
  const { profile, user } = await requirePortalPage(PERMISSIONS.USERS_READ, {
    deniedTo: "/login",
  });

  // Row-level security returns only the tiles this person's role may see.
  let apps = [];
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    const { data } = await supabase
      .from("portal_apps")
      .select("id, name, description, url, allowed_roles, sort")
      .order("sort", { ascending: true })
      .order("name", { ascending: true });
    apps = data || [];
  }

  const o = await getPermissionOverrides(user.id);
  const can = (p) => hasPermission(profile.role, p, o.granted, o.revoked);
  const activityOthers =
    [ROLES.SUPER_ADMIN, ROLES.ADMIN].includes(profile.role) ||
    (await viewerGrants(profile.id).catch(() => [])).length > 0;
  return (
    <PortalClient
      profile={profile}
      apps={apps}
      access={{
        admin: can(PERMISSIONS.USERS_ROLES),
        leads: can(PERMISSIONS.LEADS_READ),
        careers: can(PERMISSIONS.CAREERS_READ),
        activityOthers,
        prospects: can(PERMISSIONS.PROSPECTS_VIEW),
        documents: can(PERMISSIONS.DOCUMENTS),
        studio: can(PERMISSIONS.CONTENT_PUBLISH),
      }}
    />
  );
}
