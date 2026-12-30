import { NextResponse } from "next/server";
import { safeSecretEqual } from "@/lib/auth/secret-compare";
import { listStaleApplications } from "@/lib/careers/applications";
import { isExpired, RETENTION_MONTHS } from "@/lib/careers/model";
import { removeApplication } from "@/lib/careers/actions";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Daily (vercel.json): deletes rejected and withdrawn candidates whose last
// change is more than 12 months old, resumes included. Only expired records
// are touched, so even an early call can do nothing beyond the policy.
function isAuthorized(req) {
  const secret = process.env.CRON_SECRET || "";
  const auth = req.headers.get("authorization") || "";
  if (secret)
    return auth.startsWith("Bearer ") && safeSecretEqual(auth.slice(7), secret);
  return (req.headers.get("user-agent") || "").startsWith("vercel-cron/");
}

export async function GET(req) {
  if (!isAuthorized(req))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - RETENTION_MONTHS);
  const stale = (await listStaleApplications(cutoff.toISOString())).filter(
    (a) => isExpired(a)
  );
  let deleted = 0;
  for (const app of stale.slice(0, 50)) {
    const r = await removeApplication(
      app._id,
      `Retention: ${app.status} more than ${RETENTION_MONTHS} months ago`,
      null,
      req,
      { system: true }
    );
    if (r.ok) deleted++;
  }
  return NextResponse.json({ ok: true, checked: stale.length, deleted });
}
