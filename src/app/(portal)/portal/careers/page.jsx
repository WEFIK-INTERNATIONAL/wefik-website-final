import { logView } from "@/lib/activity/log";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowSquareOut as ExternalLink,
} from "@phosphor-icons/react/dist/ssr";
import { requirePortalPage } from "@/lib/auth/server";
import { PERMISSIONS, hasPermission } from "@/lib/auth/rbac";
import {
  listApplications,
  applicationSummary,
  isApplicationStoreConfigured,
} from "@/lib/careers/applications";
import { checkStorage } from "@/lib/careers/cloudinary";
import { APPLICATION_STATUSES } from "@/sanity/schemas/jobApplication";
import ApplicantCard from "./ApplicantCard";
import { card, muted, pill } from "../../ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Careers" };

const STATUS_VALUES = APPLICATION_STATUSES.map((s) => s.value);
const chip =
  "rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors border-[var(--color-border,#e1e3e1)] dark:border-[var(--color-border,#262626)]";
const chipOn =
  "border-transparent bg-[var(--color-text-primary,#1c1c1c)] text-white dark:bg-white dark:text-black";

export default async function CareersPortalPage({ searchParams }) {
  const { profile } = await requirePortalPage(PERMISSIONS.CAREERS_READ);
  await logView(profile, "Careers applicants", "/portal/careers");
  const canManage = hasPermission(profile.role, PERMISSIONS.CAREERS_MANAGE);
  const sp = await searchParams;
  const job =
    typeof sp.job === "string" && /^[a-z0-9-]+$/.test(sp.job)
      ? sp.job
      : undefined;
  const status = STATUS_VALUES.includes(sp.status) ? sp.status : undefined;

  let apps = [];
  let summary = { jobs: [], total: 0, byStatus: [] };
  let failed = !isApplicationStoreConfigured();
  if (!failed) {
    try {
      [apps, summary] = await Promise.all([
        listApplications({ job, status }),
        applicationSummary(),
      ]);
    } catch (err) {
      console.error("[portal:careers]", err?.message || err);
      failed = true;
    }
  }
  const storage = canManage ? await checkStorage() : undefined;
  const counts = Object.fromEntries(
    STATUS_VALUES.map((v) => [
      v,
      summary.byStatus.filter((s) => (s ?? "new") === v).length,
    ])
  );
  const href = (next) => {
    const q = new URLSearchParams({
      ...(job && { job }),
      ...(status && { status }),
      ...next,
    });
    for (const [k, v] of [...q]) if (!v) q.delete(k);
    const s = q.toString();
    return s ? `/portal/careers?${s}` : "/portal/careers";
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/portal"
          className="mb-1 inline-flex items-center gap-1.5 text-xs text-[var(--color-text-muted,#3b3f3c)] hover:text-[var(--color-text-primary,#1c1c1c)] dark:text-[var(--color-text-muted,#c8ccd4)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Workspace</span>
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">Careers</h1>
        <p className={muted}>
          {summary.total} application{summary.total === 1 ? "" : "s"} in total.
          Applications are kept in Sanity (private) and resumes in private
          Cloudinary storage. Times are IST.
        </p>
        {storage === false && (
          <p className="mt-2 text-xs text-red-600">
            Resume storage is not connecting. Check the Cloudinary keys in
            Vercel; applicants can still send a link.
          </p>
        )}
        {storage === null && (
          <p className="mt-2 text-xs text-red-600">
            Resume storage is not set up: add CLOUDINARY_CLOUD_NAME,
            CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in Vercel.
          </p>
        )}
      </div>

      {failed ? (
        <p className={`${card} p-8 text-center text-xs text-red-600`}>
          Could not load applications. Check SANITY_API_TOKEN in Vercel, then
          refresh.
        </p>
      ) : (
        <>
          <section
            aria-label="Roles"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
          >
            {summary.jobs.map((j) => (
              <Link
                key={j.slug}
                href={href({ job: job === j.slug ? "" : j.slug })}
                className={`${card} block p-4 transition-colors ${job === j.slug ? "ring-2 ring-black/30 dark:ring-white/40" : ""}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-sm font-bold">{j.title}</h2>
                  <span className={pill}>{j.isOpen ? "Open" : "Closed"}</span>
                </div>
                <p className={`${muted} mt-2`}>
                  {j.total} applied · {j.fresh} new · {j.shortlisted} in
                  progress
                </p>
              </Link>
            ))}
            {summary.jobs.length === 0 && (
              <p className={`${card} p-4 ${muted}`}>
                No roles yet. Add them in the content studio under Job Opening.
              </p>
            )}
          </section>

          <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
            <Link
              href={href({ status: "" })}
              className={`${chip} ${!status ? chipOn : ""}`}
            >
              All ({summary.total})
            </Link>
            {APPLICATION_STATUSES.map((s) => (
              <Link
                key={s.value}
                href={href({ status: s.value })}
                className={`${chip} ${status === s.value ? chipOn : ""}`}
              >
                {s.title} ({counts[s.value]})
              </Link>
            ))}
            <a
              href="https://www.wefik.in/studio/structure/jobApplication"
              target="_blank"
              rel="noopener noreferrer"
              className={`${chip} inline-flex items-center gap-1`}
            >
              Open in Sanity <ExternalLink className="h-3 w-3" />
            </a>
          </nav>

          <section aria-label="Applicants" className="space-y-3">
            {apps.length === 0 ? (
              <p className={`${card} p-8 text-center ${muted}`}>
                No applications match these filters.
              </p>
            ) : (
              apps.map((a) => (
                <ApplicantCard
                  key={a._id}
                  app={a}
                  canManage={canManage}
                  statuses={APPLICATION_STATUSES}
                />
              ))
            )}
          </section>
        </>
      )}
    </div>
  );
}
