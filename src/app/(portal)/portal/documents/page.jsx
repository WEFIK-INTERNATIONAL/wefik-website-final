import { redirect } from "next/navigation";
import { requirePortalPage } from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";
import {
  requireDocuments,
  listTypes,
  listDocuments,
} from "@/lib/documents/store";
import { canImport } from "@/lib/documents/model";
import { logView } from "@/lib/activity/log";
import { SEO } from "@/lib/seo";
import DocumentsClient from "./DocumentsClient";
import { errorBox, muted } from "../../ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Documents" };

export default async function DocumentsPage() {
  const { profile } = await requirePortalPage(PERMISSIONS.DOCUMENTS);
  const access = await requireDocuments();
  if (!access.authorized || !access.categories.length) redirect("/portal");

  let types = [];
  let first = null;
  try {
    types = (await listTypes()).filter((t) =>
      access.categories.includes(t.category)
    );
    first = await listDocuments({}, types);
  } catch (err) {
    console.error("[documents:page]", err?.message || err);
  }
  await logView(profile, "Documents", "/portal/documents");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Documents</h1>
        <p className={muted}>
          Every numbered WEFIK document. Create the number here first, then put
          the number, code and QR on the document.
        </p>
      </div>
      {first ? (
        <DocumentsClient
          initialTypes={types}
          initial={first}
          isAdmin={canImport(profile.role)}
          categories={access.categories}
          domain={SEO.domain}
        />
      ) : (
        <p role="alert" className={errorBox}>
          The document register isn&apos;t set up yet, or can&apos;t be reached.
          Ask the WEFIK admin to run its database update.
        </p>
      )}
    </div>
  );
}
