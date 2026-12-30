import { requirePortalPage } from "@/lib/auth/server";
import { PERMISSIONS, ROLES, hasPermission } from "@/lib/auth/rbac";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { viewerGrants, visiblePeople } from "@/lib/activity/query";
import ActivityClient from "./ActivityClient";
import { muted } from "../../ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Activity" };

export default async function ActivityPage({ searchParams }) {
  const { profile } = await requirePortalPage(PERMISSIONS.USERS_READ);
  const isSuper = profile.role === ROLES.SUPER_ADMIN;
  const canManage = hasPermission(profile.role, PERMISSIONS.USERS_ROLES);

  let people = [];
  let staff = [];
  try {
    const grants = isSuper ? [] : await viewerGrants(profile.id);
    people = (await visiblePeople(profile, grants)).people.filter(
      (p) => p.id !== profile.id
    );
    if (canManage) {
      const { data } = await getSupabaseAdmin()
        .from("profiles")
        .select("id, full_name, email, role, status")
        .order("full_name");
      staff = data ?? [];
    }
  } catch (err) {
    console.error("[activity:page]", err?.message || err);
  }
  const seesOthers =
    isSuper || profile.role === ROLES.ADMIN || people.length > 0;
  const tab = (await searchParams)?.tab;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight sm:text-2xl">
          Activity
        </h1>
        <p className={muted}>
          A permanent record of what happens in the WEFIK Workspace: what was
          done, when, by whom and why. Entries can&apos;t be edited or deleted.
          Times are IST.
        </p>
      </div>
      <ActivityClient
        me={{ id: profile.id, name: profile.full_name, role: profile.role }}
        people={people.map(({ id, full_name, role, level }) => ({
          id,
          name: full_name,
          role,
          level,
        }))}
        staff={staff.map(({ id, full_name, email, role, status }) => ({
          id,
          name: full_name,
          email,
          role,
          status,
        }))}
        seesOthers={seesOthers}
        canManage={canManage}
        isSuper={isSuper}
        initialTab={["mine", "team", "access"].includes(tab) ? tab : "mine"}
      />
    </div>
  );
}
