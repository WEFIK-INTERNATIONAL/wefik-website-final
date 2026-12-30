import { logView } from "@/lib/activity/log";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import {
  requirePortalPage,
  createServerSupabaseClient,
} from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";
import { card, muted, tableHead, tableBody } from "../../ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Leads" };

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

export default async function LeadsPage() {
  const { profile: viewer } = await requirePortalPage(PERMISSIONS.LEADS_READ);
  await logView(viewer, "Leads", "/portal/leads");

  let leads = [];
  let failed = false;
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("leads")
      .select(
        "id, created_at, name, email, phone, service, source, message, status"
      )
      .order("created_at", { ascending: false })
      .limit(200);
    leads = data || [];
    failed = Boolean(error);
  }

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
        <h1 className="text-2xl font-bold tracking-tight">Leads</h1>
        <p className={muted}>
          The latest {leads.length} enquiries from the website, newest first.
          Times are IST.
        </p>
      </div>

      <div className={`overflow-hidden ${card}`}>
        {failed ? (
          <p className="p-8 text-center text-xs text-red-600">
            Could not load leads. Refresh to try again.
          </p>
        ) : leads.length === 0 ? (
          <p className={`p-8 text-center ${muted}`}>No leads yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className={tableHead}>
                <tr>
                  <th className="p-4 font-semibold">Received</th>
                  <th className="p-4 font-semibold">Contact</th>
                  <th className="p-4 font-semibold">Service</th>
                  <th className="p-4 font-semibold">Message</th>
                  <th className="p-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className={tableBody}>
                {leads.map((lead) => (
                  <tr key={lead.id} className="align-top">
                    <td className="p-4 whitespace-nowrap">
                      {dateFmt.format(new Date(lead.created_at))}
                    </td>
                    <td className="p-4">
                      <div className="font-semibold">{lead.name}</div>
                      <a
                        href={`mailto:${lead.email}`}
                        className="block underline"
                      >
                        {lead.email}
                      </a>
                      {lead.phone && (
                        <a href={`tel:${lead.phone}`} className="block">
                          {lead.phone}
                        </a>
                      )}
                    </td>
                    <td className="p-4">
                      {lead.service || "—"}
                      {lead.source && (
                        <div className={muted}>via {lead.source}</div>
                      )}
                    </td>
                    <td className="max-w-md p-4 whitespace-pre-line">
                      {lead.message}
                    </td>
                    <td className="p-4 capitalize">{lead.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
