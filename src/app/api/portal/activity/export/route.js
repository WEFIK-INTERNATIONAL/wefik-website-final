import { NextResponse } from "next/server";
import { requireServerPermission } from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";
import { readActivity } from "@/lib/activity/query";
import { toCsv } from "@/lib/activity/csv";
import { logActivity } from "@/lib/activity/log";

export const dynamic = "force-dynamic";
const MAX = 5000;

// GET same filters as /api/portal/activity, plus scope=mine|team.
// Returns a CSV of the rows the person may see, at their access level.
// The export itself is recorded.
export async function GET(request) {
  const check = await requireServerPermission(PERMISSIONS.USERS_READ);
  if (!check.authorized)
    return NextResponse.json({ error: check.error }, { status: check.status });
  const p = new URL(request.url).searchParams;
  const f = Object.fromEntries(
    ["person", "category", "outcome", "from", "to", "q", "reason"].map((k) => [
      k,
      p.get(k) || undefined,
    ])
  );
  if (p.get("scope") !== "team") f.person = check.profile.id;

  const result = await readActivity(check.profile, f, request, { limit: MAX });
  if (result.error)
    return NextResponse.json(
      { error: result.error },
      { status: result.status }
    );

  await logActivity({
    actor: check.profile,
    action: "activity.export",
    category: "activity",
    summary: `Exported ${result.rows.length} activity entries as CSV${f.person === check.profile.id ? " (own activity)" : ""}`,
    target: {
      type: "activity",
      label: f.person === check.profile.id ? "Own activity" : "Team activity",
    },
    reason: f.reason?.trim() || "Own activity export",
    reasonSource: f.reason?.trim() ? "user" : "system",
    details: {
      filters: { ...f, reason: undefined },
      rows: result.rows.length,
      truncated: Boolean(result.nextBefore),
    },
    request,
  });

  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(toCsv(result.rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="wefik-activity-${stamp}.csv"`,
      "Cache-Control": "no-store",
      ...(result.nextBefore && { "X-Truncated": String(MAX) }),
    },
  });
}
