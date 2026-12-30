import { logView } from "@/lib/activity/log";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { requirePortalPage, getPermissionOverrides } from "@/lib/auth/server";
import { PERMISSIONS, hasPermission, ROLES } from "@/lib/auth/rbac";
import { isSheetConfigured, sheetId } from "@/lib/prospects/sheets";
import { loadLeadSheet } from "@/lib/prospects/data";
import { summarise } from "@/lib/prospects/model";
import ProspectsClient from "./ProspectsClient";
import { card, muted } from "../../ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Prospects" };

export default async function ProspectsPage() {
  const { profile, user } = await requirePortalPage(PERMISSIONS.PROSPECTS_VIEW);
  const o = await getPermissionOverrides(user.id);
  const canEdit = hasPermission(
    profile.role,
    PERMISSIONS.PROSPECTS_EDIT,
    o.granted,
    o.revoked
  );
  const isAdmin = [ROLES.SUPER_ADMIN, ROLES.ADMIN].includes(profile.role);

  let data = null;
  let problem = "";
  let readError = "";
  if (!isSheetConfigured()) problem = "setup";
  else {
    try {
      data = await loadLeadSheet();
    } catch (err) {
      console.error("[prospects]", err?.message || err);
      problem = "read";
      readError = String(err?.message || err).slice(0, 300);
    }
  }

  // The visit is recorded with the sheet connection's state, so admins can
  // see in Activity whether the Lead Sheet is reachable (and why not).
  await logView(profile, "Prospects (Lead Sheet)", "/portal/prospects", {
    sheet:
      problem === "setup"
        ? "not_configured"
        : problem === "read"
          ? "error"
          : "connected",
    ...(readError && { error: readError }),
    ...(data && { leads: data.leads.length }),
  });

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
        <h1 className="text-2xl font-bold tracking-tight">Prospects</h1>
        <p className={muted}>
          The WEFIK Lead Sheet, live.{" "}
          {canEdit
            ? "You can update leads and log outreach; changes go straight into the sheet."
            : "You have view access. Ask an admin if you need to edit."}{" "}
          {isAdmin && (
            <a
              className="underline"
              href={`https://docs.google.com/spreadsheets/d/${sheetId()}/edit`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open the Google Sheet
            </a>
          )}
        </p>
      </div>

      {problem === "setup" && (
        <div className={`${card} p-6 text-xs leading-relaxed`}>
          <p className="font-semibold">
            The Lead Sheet isn&apos;t connected yet.
          </p>
          {isAdmin ? (
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>
                In Google Cloud, create a service account, enable the Google
                Sheets API and create a JSON key.
              </li>
              <li>
                Share the Lead Sheet with the service account&apos;s email
                address as an Editor.
              </li>
              <li>
                In Vercel, add GOOGLE_SERVICE_ACCOUNT_EMAIL and
                GOOGLE_SERVICE_ACCOUNT_KEY (the key&apos;s private_key), then
                redeploy.
              </li>
            </ol>
          ) : (
            <p className={muted}>An admin needs to finish the setup.</p>
          )}
        </div>
      )}
      {problem === "read" && (
        <p className={`${card} p-6 text-xs text-red-600`}>
          Couldn&apos;t read the Lead Sheet. Check that it&apos;s shared with
          the service account, then refresh.
        </p>
      )}
      {data && (
        <ProspectsClient
          leads={data.leads}
          groups={data.groups}
          headers={data.headers}
          lists={data.lists}
          outreach={data.outreach.slice(0, 200)}
          summary={summarise(data.leads)}
          dncCount={data.dncCount}
          canEdit={canEdit}
        />
      )}
    </div>
  );
}
