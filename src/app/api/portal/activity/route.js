import { NextResponse } from "next/server";
import { requireServerPermission } from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";
import { readActivity } from "@/lib/activity/query";

export const dynamic = "force-dynamic";

// GET ?person=&category=&outcome=&from=&to=&q=&before=&reason=
// Activity the signed-in person may see, at the detail their access allows.
export async function GET(request) {
  const check = await requireServerPermission(PERMISSIONS.USERS_READ);
  if (!check.authorized)
    return NextResponse.json({ error: check.error }, { status: check.status });
  const p = new URL(request.url).searchParams;
  const f = Object.fromEntries(
    [
      "person",
      "category",
      "outcome",
      "from",
      "to",
      "q",
      "before",
      "reason",
    ].map((k) => [k, p.get(k) || undefined])
  );
  try {
    const result = await readActivity(check.profile, f, request);
    if (result.error) {
      return NextResponse.json(
        { error: result.error, needReason: result.needReason ?? false },
        { status: result.status }
      );
    }
    return NextResponse.json(
      { rows: result.rows, nextBefore: result.nextBefore },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[activity:read]", err?.message || err);
    return NextResponse.json(
      { error: "Couldn't load activity." },
      { status: 500 }
    );
  }
}
