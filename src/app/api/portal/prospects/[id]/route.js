import { NextResponse } from "next/server";
import { requireServerPermission } from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";
import {
  isSheetConfigured,
  readRanges,
  writeCells,
} from "@/lib/prospects/sheets";
import { loadLeadSheet, findLead } from "@/lib/prospects/data";
import { validateChanges, cellWrites, LEADS_TAB } from "@/lib/prospects/model";
import { audit } from "@/lib/prospects/audit";

export const dynamic = "force-dynamic";
const fail = (status, error) => NextResponse.json({ error }, { status });

// Changes a lead's human columns in the Lead Sheet (prospects.edit).
export async function PATCH(request, { params }) {
  const check = await requireServerPermission(PERMISSIONS.PROSPECTS_EDIT);
  if (!check.authorized) return fail(check.status, check.error);
  if (!isSheetConfigured())
    return fail(503, "The Lead Sheet isn't connected yet.");

  const { id } = await params;
  const leadId = decodeURIComponent(id);
  const body = await request.json().catch(() => ({}));
  const by = check.profile.full_name || check.profile.email;

  try {
    const sheet = await loadLeadSheet();
    const lead = findLead(sheet.leads, leadId);
    if (!lead)
      return fail(404, "Lead not found. It may have been moved or removed.");

    const result = validateChanges(body.changes, sheet.lists, { by });
    if (result.error) return fail(400, result.error);

    // The worker may have reordered rows since we read; confirm the row first.
    const [[idCell = []] = []] = await readRanges([
      `${LEADS_TAB}!A${lead._row}`,
    ]);
    if (String(idCell[0] ?? "").trim() !== leadId) {
      return fail(
        409,
        "The sheet changed while you were editing. Refresh and try again."
      );
    }

    await writeCells(cellWrites(sheet.headers, lead._row, result.updates));
    const before = Object.fromEntries(
      Object.keys(result.updates).map((k) => [k, lead[k] ?? ""])
    );
    await audit(
      check.user.id,
      "prospects.update",
      leadId,
      { before, after: result.updates },
      request.headers.get("x-forwarded-for")?.split(",")[0]
    );
    return NextResponse.json({ ok: true, updates: result.updates });
  } catch (err) {
    console.error("[prospects:update]", err?.message || err);
    return fail(502, "Couldn't save to the Lead Sheet. Try again in a moment.");
  }
}
