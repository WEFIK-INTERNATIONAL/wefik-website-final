import { NextResponse } from "next/server";
import {
  requireDocuments,
  listTypes,
  listDocuments,
} from "@/lib/documents/store";
import { STATUSES, formatCode, verifyUrl } from "@/lib/documents/model";
import { csv } from "@/lib/activity/csv";
import { logActivity } from "@/lib/activity/log";
import { SEO } from "@/lib/seo";

export const dynamic = "force-dynamic";
const BATCH = 1000;
const MAX = 20000;

// GET same filters as the list: a CSV that opens in Excel or Google Sheets.
export async function GET(request) {
  const check = await requireDocuments();
  if (!check.authorized)
    return NextResponse.json({ error: check.error }, { status: check.status });
  const p = new URL(request.url).searchParams;
  const filters = {
    type: p.get("type") || "",
    status: p.get("status") in STATUSES ? p.get("status") : "",
    q: p.get("q") || "",
  };
  try {
    const types = (await listTypes()).filter((t) =>
      check.categories.includes(t.category)
    );
    const names = Object.fromEntries(types.map((t) => [t.code, t.name]));
    const rows = [];
    for (let total = 1; rows.length < Math.min(total, MAX);) {
      const page = await listDocuments(
        { ...filters, offset: rows.length, limit: BATCH },
        types
      );
      total = page.total;
      if (!page.rows.length) break;
      rows.push(...page.rows);
    }
    await logActivity({
      actor: check.profile,
      action: "documents.export",
      category: "documents",
      summary: `Exported ${rows.length} documents as CSV`,
      target: { type: "document", label: "Document register" },
      reason: "Register export",
      details: { filters, rows: rows.length },
      request,
    });
    const file = csv(
      [
        "Number",
        "Security code",
        "Type",
        "Name",
        "For",
        "Date",
        "Status",
        "Verify link",
        "Created by",
        "Created (UTC)",
        "Note",
        "Cancel reason",
      ],
      rows.map((r) => [
        r.number,
        formatCode(r.code),
        names[r.type_code],
        r.holder_name,
        r.title,
        r.issued_on,
        STATUSES[r.status],
        verifyUrl(SEO.domain, r.number, r.code),
        r.creator?.full_name,
        r.created_at,
        r.note,
        r.cancel_reason,
      ])
    );
    return new NextResponse(file, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="wefik-documents-${new Date().toISOString().slice(0, 10)}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[documents:export]", err?.message || err);
    return NextResponse.json(
      { error: "Couldn't export the documents." },
      { status: 500 }
    );
  }
}
