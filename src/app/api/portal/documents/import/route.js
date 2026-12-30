import { NextResponse } from "next/server";
import {
  requireDocuments,
  listTypes,
  importDocuments,
} from "@/lib/documents/store";
import { canImport, parseImport } from "@/lib/documents/model";
import { logActivity } from "@/lib/activity/log";

export const dynamic = "force-dynamic";
const fail = (status, error) => NextResponse.json({ error }, { status });

// POST { text, save }: checks pasted old documents; saves them when `save` is true.
export async function POST(request) {
  const check = await requireDocuments();
  if (!check.authorized) return fail(check.status, check.error);
  if (!canImport(check.profile.role))
    return fail(403, "Only an admin can import old documents.");
  const body = await request.json().catch(() => ({}));
  if (typeof body.text !== "string" || body.text.length > 400000)
    return fail(400, "Paste up to 1,000 rows.");
  try {
    const { rows, errors } = parseImport(body.text, await listTypes());
    const summary = {
      ready: rows.length,
      review: rows.filter((r) => r.status === "review").map((r) => r.number),
      errors,
    };
    if (!body.save) return NextResponse.json(summary);
    if (errors.length || !rows.length)
      return fail(400, "Fix the lines listed first.");
    const result = await importDocuments(rows, check.profile.id);
    await logActivity({
      actor: check.profile,
      action: "documents.import",
      category: "documents",
      summary: `Imported ${result.added} old documents${result.skipped ? `, ${result.skipped} were already there` : ""}`,
      target: { type: "document", label: "Old documents" },
      reason: "Bringing old numbers into the register",
      details: { ...result, review: summary.review },
      request,
    });
    return NextResponse.json({ ...summary, ...result });
  } catch (err) {
    console.error("[documents:import]", err?.message || err);
    return fail(500, "Couldn't import the documents. Try again in a moment.");
  }
}
