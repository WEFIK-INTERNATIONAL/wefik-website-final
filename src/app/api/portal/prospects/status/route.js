import { NextResponse } from "next/server";
import {
  isSheetConfigured,
  serviceAccountEmail,
  readRanges,
} from "@/lib/prospects/sheets";
import { checkRateLimit } from "@/lib/ai/ratelimit";
import { logActivity } from "@/lib/activity/log";

export const dynamic = "force-dynamic";

// Is the Lead Sheet reachable from the website? Answers only yes or no.
// The details (which robot account, Google's exact error) go to the
// activity log, which only the super admin and admins can read.
export async function GET(request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!(await checkRateLimit("prospects-status", ip)).success) {
    return NextResponse.json(
      { error: "Too many checks. Wait a minute." },
      { status: 429 }
    );
  }
  const configured = isSheetConfigured();
  let connected = false;
  let error = null;
  let rows = 0;
  if (configured) {
    try {
      const [ids] = await readRanges(["Leads!A3:A2000"]);
      rows = ids.length;
      connected = true;
    } catch (err) {
      error = String(err?.message || err).slice(0, 300);
    }
  }
  await logActivity({
    actor: null,
    action: "prospects.connection_check",
    category: "prospects",
    summary: !configured
      ? "Lead Sheet connection check: keys not set up"
      : connected
        ? `Lead Sheet connection check: connected (${rows} rows)`
        : "Lead Sheet connection check: failed",
    target: { type: "sheet", label: "WEFIK Lead Sheet" },
    outcome: connected ? "success" : "failed",
    reason: "Connection check",
    details: {
      service_account: serviceAccountEmail() || null,
      configured,
      connected,
      rows,
      error,
    },
    request,
  });
  return NextResponse.json(
    { configured, connected },
    { headers: { "Cache-Control": "no-store" } }
  );
}
