import { NextResponse } from "next/server";
import {
  requireDocuments,
  listTypes,
  getDocument,
  changeDocument,
} from "@/lib/documents/store";
import { canImport } from "@/lib/documents/model";
import { logActivity, cleanReason } from "@/lib/activity/log";

export const dynamic = "force-dynamic";
const fail = (status, error) => NextResponse.json({ error }, { status });
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// PATCH { action: "cancel", reason } or
//       { action: "settle", holder, title, reason } for an old number in review.
export async function PATCH(request, { params }) {
  const check = await requireDocuments();
  if (!check.authorized) return fail(check.status, check.error);
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const reason = cleanReason(body.reason);
  if (!reason) return fail(400, "Give a short reason (at least 3 characters).");
  if (!UUID.test(id)) return fail(404, "Document not found.");

  try {
    const doc = await getDocument(id);
    const type = (await listTypes()).find((t) => t.code === doc?.type_code);
    if (!doc || !check.categories.includes(type?.category))
      return fail(404, "Document not found.");

    let saved;
    let summary;
    if (body.action === "cancel") {
      saved = await changeDocument(id, ["valid", "review"], {
        status: "cancelled",
        cancelled_at: new Date().toISOString(),
        cancelled_by: check.profile.id,
        cancel_reason: reason,
      });
      summary = `Cancelled ${doc.number} (${doc.holder_name})`;
    } else if (body.action === "settle") {
      if (!canImport(check.profile.role))
        return fail(403, "Only an admin can settle an old number.");
      const holder = String(body.holder ?? "").trim();
      const title = String(body.title ?? "").trim();
      if (holder.length < 2 || holder.length > 160)
        return fail(400, "Enter the name of the person who holds this number.");
      if (title.length < 2 || title.length > 200)
        return fail(400, "Say what the document is for.");
      saved = await changeDocument(id, ["review"], {
        status: "valid",
        holder_name: holder,
        title,
      });
      summary = `Settled ${doc.number}: it belongs to ${holder}`;
    } else return fail(400, "Unknown action.");
    if (!saved)
      return fail(
        409,
        "This document has already changed. Refresh and check it."
      );

    await logActivity({
      actor: check.profile,
      action: `documents.${body.action}`,
      category: "documents",
      summary,
      target: { type: "document", id, label: doc.number },
      reason,
      reasonSource: "user",
      details: {
        before: {
          status: doc.status,
          holder: doc.holder_name,
          title: doc.title,
        },
        after: {
          status: saved.status,
          holder: saved.holder_name,
          title: saved.title,
        },
      },
      request,
    });
    return NextResponse.json({ document: saved });
  } catch (err) {
    console.error("[documents:change]", err?.message || err);
    return fail(500, "Couldn't save the change. Try again in a moment.");
  }
}
