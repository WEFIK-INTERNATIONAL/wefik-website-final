import { NextResponse } from "next/server";
import { requireServerPermission } from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";
import { changeApplication, removeApplication } from "@/lib/careers/actions";

export const dynamic = "force-dynamic";
const fail = (status, error) => NextResponse.json({ error }, { status });

// Change a candidate: stage (rejection needs a reason), notes, archive,
// tags, your rating. careers.manage.
export async function PATCH(request, { params }) {
  const check = await requireServerPermission(PERMISSIONS.CAREERS_MANAGE);
  if (!check.authorized) return fail(check.status, check.error);
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  try {
    const r = await changeApplication(
      decodeURIComponent(id),
      body,
      check.profile,
      request
    );
    if (r.error) return fail(r.status, r.error);
    return NextResponse.json({ ok: true, app: r.app });
  } catch (err) {
    console.error("[portal:careers] update failed:", err?.message || err);
    return fail(500, "Could not save. Try again.");
  }
}

// Permanently delete a candidate and their resume. careers.delete + reason.
export async function DELETE(request, { params }) {
  const check = await requireServerPermission(PERMISSIONS.CAREERS_DELETE);
  if (!check.authorized) return fail(check.status, check.error);
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  try {
    const r = await removeApplication(
      decodeURIComponent(id),
      body.reason,
      check.profile,
      request
    );
    if (r.error) return fail(r.status, r.error);
    return NextResponse.json({ ok: true, already: Boolean(r.already) });
  } catch (err) {
    console.error("[portal:careers] delete failed:", err?.message || err);
    return fail(500, "Could not delete. Try again.");
  }
}
