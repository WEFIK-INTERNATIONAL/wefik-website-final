import { NextResponse } from "next/server";
import { requireServerPermission } from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";
import {
  isSheetConfigured,
  readRanges,
  writeCells,
} from "@/lib/prospects/sheets";
import { loadLeadSheet, findLead, clearSheetCache } from "@/lib/prospects/data";
import { validateChanges, cellWrites, LEADS_TAB } from "@/lib/prospects/model";
import { logActivity, cleanReason } from "@/lib/activity/log";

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
    const why = cleanReason(body.reason);
    await clearSheetCache();
    await logActivity({
      actor: check.profile,
      action: "prospects.update",
      category: "prospects",
      summary: `Updated ${lead["Business Name"]} in the Lead Sheet (${Object.keys(result.updates).join(", ")})`,
      target: { type: "lead", id: leadId, label: lead["Business Name"] },
      reason: why ?? "Lead follow-up",
      reasonSource: why ? "user" : "system",
      details: { before, after: result.updates, sheet_row: lead._row },
      request,
    });
    return NextResponse.json({ ok: true, updates: result.updates });
  } catch (err) {
    console.error("[prospects:update]", err?.message || err);
    return fail(502, "Couldn't save to the Lead Sheet. Try again in a moment.");
  }
}
