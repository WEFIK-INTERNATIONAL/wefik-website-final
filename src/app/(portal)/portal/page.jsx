import {
  requirePortalPage,
  createServerSupabaseClient,
} from "@/lib/auth/server";
import { PERMISSIONS, hasPermission } from "@/lib/auth/rbac";
import PortalClient from "./PortalClient";

export const dynamic = "force-dynamic";

export default async function PortalDashboardPage() {
  const { profile } = await requirePortalPage(PERMISSIONS.USERS_READ, {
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

  const can = (p) => hasPermission(profile.role, p);
  return (
    <PortalClient
      profile={profile}
      apps={apps}
      access={{
        admin: can(PERMISSIONS.USERS_ROLES),
        leads: can(PERMISSIONS.LEADS_READ),
        careers: can(PERMISSIONS.CAREERS_READ),
        prospects: can(PERMISSIONS.PROSPECTS_VIEW),
        studio: can(PERMISSIONS.CONTENT_PUBLISH),
      }}
    />
  );
}
