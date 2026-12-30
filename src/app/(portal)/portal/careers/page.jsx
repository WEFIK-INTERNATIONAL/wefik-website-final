import { logView } from "@/lib/activity/log";
import { ArrowSquareOut } from "@phosphor-icons/react/dist/ssr";
import { requirePortalPage, getPermissionOverrides } from "@/lib/auth/server";
import { PERMISSIONS, hasPermission } from "@/lib/auth/rbac";
import {
  listApplications,
  applicationSummary,
  getTagList,
  isApplicationStoreConfigured,
} from "@/lib/careers/applications";
import { checkStorage } from "@/lib/careers/cloudinary";
import { APPLICATION_STATUSES } from "@/sanity/schemas/jobApplication";
import CareersClient from "./CareersClient";
import { card, muted, pageTitle, ghostButton } from "../../ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Careers" };

export default async function CareersPortalPage() {
  const { profile, user } = await requirePortalPage(PERMISSIONS.CAREERS_READ);
  const o = await getPermissionOverrides(user.id);
  const can = (p) => hasPermission(profile.role, p, o.granted, o.revoked);
  const canManage = can(PERMISSIONS.CAREERS_MANAGE);

  let apps = [];
  let jobs = [];
  let tags = [];
  let failed = !isApplicationStoreConfigured();
  if (!failed) {
    try {
      const [list, summary, tagList] = await Promise.all([
        listApplications(),
        applicationSummary(),
        getTagList(),
      ]);
      apps = list;
      jobs = summary.jobs;
      tags = tagList;
    } catch (err) {
      console.error("[portal:careers]", err?.message || err);
      failed = true;
    }
  }
  const [storage] = await Promise.all([
    canManage ? checkStorage() : undefined,
    logView(profile, "Careers applicants", "/portal/careers"),
  ]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className={pageTitle}>Careers</h1>
          <p className={muted}>
            Applicants for every role. Rejected and withdrawn candidates are
            deleted automatically 12 months after their last update.
          </p>
        </div>
        <a
          href="https://www.wefik.in/studio/structure/jobApplication"
          target="_blank"
          rel="noopener noreferrer"
          className={ghostButton}
        >
          Open in Sanity <ArrowSquareOut size={14} />
        </a>
      </header>
      {storage === false && (
        <p className="text-[13px] text-red-600">
          Resume storage is not connecting. Check the Cloudinary keys in Vercel;
          applicants can still send a link.
        </p>
      )}
      {storage === null && (
        <p className="text-[13px] text-red-600">
          Resume storage is not set up: add the Cloudinary keys in Vercel.
        </p>
      )}
      {failed ? (
        <p className={`${card} p-8 text-center text-[13px] text-red-600`}>
          Could not load applications. Check SANITY_API_TOKEN in Vercel, then
          refresh.
        </p>
      ) : (
        <CareersClient
          initialApps={apps}
          jobs={jobs}
          initialTags={tags}
          statuses={APPLICATION_STATUSES}
          me={{ id: profile.id, name: profile.full_name }}
          canManage={canManage}
          canDelete={can(PERMISSIONS.CAREERS_DELETE)}
          canManageTags={can(PERMISSIONS.USERS_ROLES)}
        />
      )}
    </div>
  );
}
