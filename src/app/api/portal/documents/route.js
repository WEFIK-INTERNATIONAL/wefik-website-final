import { NextResponse } from "next/server";
import {
  requireDocuments,
  listTypes,
  listDocuments,
  issueDocument,
} from "@/lib/documents/store";
import { validateIssue, STATUSES } from "@/lib/documents/model";
import { logActivity } from "@/lib/activity/log";

export const dynamic = "force-dynamic";
const fail = (status, error) => NextResponse.json({ error }, { status });

// GET ?type=&status=&q=&offset=: documents of the kinds this person may see.
export async function GET(request) {
  const check = await requireDocuments();
  if (!check.authorized) return fail(check.status, check.error);
  const p = new URL(request.url).searchParams;
  try {
    const types = (await listTypes()).filter((t) =>
      check.categories.includes(t.category)
    );
    const result = await listDocuments(
      {
        type: p.get("type") || "",
        status: p.get("status") in STATUSES ? p.get("status") : "",
        q: p.get("q") || "",
        offset: Math.max(0, Number.parseInt(p.get("offset"), 10) || 0),
      },
      types
    );
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("[documents:list]", err?.message || err);
    return fail(500, "Couldn't load the documents. Try again in a moment.");
  }
}

// POST { type, holder, title, issuedOn, note, requestKey }: takes the next number.
export async function POST(request) {
  const check = await requireDocuments();
  if (!check.authorized) return fail(check.status, check.error);
  const body = await request.json().catch(() => ({}));
  try {
    const types = await listTypes();
    const { doc, error } = validateIssue(body, types, check.categories);
    if (error) return fail(400, error);
    const saved = await issueDocument(doc, check.profile.id);
    const typeName = types.find((t) => t.code === doc.type).name;
    await logActivity({
      actor: check.profile,
      action: "documents.issue",
      category: "documents",
      summary: `Created ${saved.number}: ${typeName} for ${saved.holder_name}`,
      target: { type: "document", id: saved.id, label: saved.number },
      reason: doc.note ?? "Document created",
      reasonSource: doc.note ? "user" : "system",
      details: { title: saved.title, issued_on: saved.issued_on },
      request,
    });
    return NextResponse.json({ document: saved }, { status: 201 });
  } catch (err) {
    console.error("[documents:issue]", err?.message || err);
    return fail(
      500,
      "Couldn't create the number. Nothing was used up; try again."
    );
  }
}
