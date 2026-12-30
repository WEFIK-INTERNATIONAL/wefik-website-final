import { NextResponse } from "next/server";
import { requireDocuments, addType } from "@/lib/documents/store";
import { canImport, validateType } from "@/lib/documents/model";
import { logActivity } from "@/lib/activity/log";

export const dynamic = "force-dynamic";
const fail = (status, error) => NextResponse.json({ error }, { status });

// POST { code, name, category, financialYear }: adds a document type (admins).
export async function POST(request) {
  const check = await requireDocuments();
  if (!check.authorized) return fail(check.status, check.error);
  if (!canImport(check.profile.role))
    return fail(403, "Only an admin can add document types.");
  const { type, error } = validateType(await request.json().catch(() => ({})));
  if (error) return fail(400, error);
  try {
    const result = await addType(type);
    if (result.error) return fail(409, result.error);
    await logActivity({
      actor: check.profile,
      action: "documents.type_add",
      category: "documents",
      summary: `Added the document type ${type.name} (${type.code})`,
      target: { type: "document_type", id: type.code, label: type.name },
      reason: "New kind of document",
      details: type,
      request,
    });
    return NextResponse.json(
      { type: { ...type, is_active: true } },
      { status: 201 }
    );
  } catch (err) {
    console.error("[documents:type]", err?.message || err);
    return fail(500, "Couldn't add the document type. Try again in a moment.");
  }
}
