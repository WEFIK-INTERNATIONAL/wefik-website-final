import { NextResponse } from "next/server";
import { requireServerPermission } from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";
import { changeApplication } from "@/lib/careers/actions";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// POST { ids: [...], change: { status?, reject?, archived?, addTag?, removeTag? }, reason? }
// Applies one change to up to 100 candidates; each is saved and logged.
export async function POST(request) {
  const check = await requireServerPermission(PERMISSIONS.CAREERS_MANAGE);
  if (!check.authorized)
    return NextResponse.json({ error: check.error }, { status: check.status });
  const { ids, change = {}, reason } = await request.json().catch(() => ({}));
  if (
    !Array.isArray(ids) ||
    !ids.length ||
    ids.length > 100 ||
    !ids.every((x) => typeof x === "string")
  ) {
    return NextResponse.json(
      { error: "Select between 1 and 100 candidates." },
      { status: 400 }
    );
  }
  const results = [];
  for (const id of [...new Set(ids)]) {
    try {
      let body = { reason };
      if (change.status)
        body = { ...body, status: change.status, reject: change.reject };
      if (typeof change.archived === "boolean") body.archived = change.archived;
      if (change.addTag || change.removeTag) {
        const { getApplication } = await import("@/lib/careers/applications");
        const a = await getApplication(id);
        const tags = new Set(a?.tags ?? []);
        if (change.addTag) tags.add(change.addTag);
        if (change.removeTag) tags.delete(change.removeTag);
        body.tags = [...tags];
      }
      const r = await changeApplication(id, body, check.profile, request);
      results.push({ id, ok: !r.error, error: r.error, app: r.app });
    } catch (err) {
      results.push({
        id,
        ok: false,
        error: String(err?.message || err).slice(0, 200),
      });
    }
  }
  const failed = results.filter((r) => !r.ok);
  return NextResponse.json({
    ok: failed.length === 0,
    done: results.length - failed.length,
    failed,
    apps: results.filter((r) => r.app).map((r) => r.app),
  });
}
