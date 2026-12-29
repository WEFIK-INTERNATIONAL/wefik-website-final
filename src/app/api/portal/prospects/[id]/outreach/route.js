import { NextResponse } from "next/server";
import { requireServerPermission } from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";
import {
  isSheetConfigured,
  appendRow,
  readRanges,
  writeCells,
} from "@/lib/prospects/sheets";
import { loadLeadSheet, findLead } from "@/lib/prospects/data";
import {
  outreachRow,
  dncRow,
  cellWrites,
  OUTREACH_TAB,
  DNC_TAB,
  LEADS_TAB,
  DNC_OUTCOME,
  DNC_STATUS,
} from "@/lib/prospects/model";
import { audit } from "@/lib/prospects/audit";

export const dynamic = "force-dynamic";
const fail = (status, error) => NextResponse.json({ error }, { status });

// Adds a row to the Outreach Log. "Asked not to contact" also adds the lead
// to Do Not Contact and sets its status, as the sheet's own rules require.
export async function POST(request, { params }) {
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

    const built = outreachRow(body, sheet.lists, { by, lead });
    if (built.error) return fail(400, built.error);
    await appendRow(`'${OUTREACH_TAB}'!A1`, built.row);

    let doNotContact = false;
    if (body.outcome === DNC_OUTCOME) {
      await appendRow(
        `'${DNC_TAB}'!A1`,
        dncRow(lead, { reason: body.notes, by })
      );
      const [[idCell = []] = []] = await readRanges([
        `${LEADS_TAB}!A${lead._row}`,
      ]);
      if (
        String(idCell[0] ?? "").trim() === leadId &&
        sheet.lists.leadStatus.includes(DNC_STATUS)
      ) {
        await writeCells(
          cellWrites(sheet.headers, lead._row, { "Lead Status": DNC_STATUS })
        );
      }
      doNotContact = true;
    }
    await audit(
      check.user.id,
      "prospects.outreach",
      leadId,
      { channel: body.channel, outcome: body.outcome, doNotContact },
      request.headers.get("x-forwarded-for")?.split(",")[0]
    );
    return NextResponse.json({ ok: true, doNotContact });
  } catch (err) {
    console.error("[prospects:outreach]", err?.message || err);
    return fail(502, "Couldn't save to the Lead Sheet. Try again in a moment.");
  }
}
