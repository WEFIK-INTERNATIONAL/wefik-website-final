import { NextResponse } from "next/server";
import { requireServerPermission } from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";
import { getTagList, setTagList } from "@/lib/careers/applications";
import { cleanTagList } from "@/lib/careers/model";
import { logActivity } from "@/lib/activity/log";

export const dynamic = "force-dynamic";

export async function GET() {
  const check = await requireServerPermission(PERMISSIONS.CAREERS_READ);
  if (!check.authorized)
    return NextResponse.json({ error: check.error }, { status: check.status });
  return NextResponse.json({ tags: await getTagList() });
}

// PUT { tags: [...] }: admins manage the tag list.
export async function PUT(request) {
  const check = await requireServerPermission(PERMISSIONS.USERS_ROLES);
  if (!check.authorized)
    return NextResponse.json({ error: check.error }, { status: check.status });
  const body = await request.json().catch(() => ({}));
  const r = cleanTagList(body.tags);
  if (r.error) return NextResponse.json({ error: r.error }, { status: 400 });
  const before = await getTagList();
  await setTagList(r.tags);
  await logActivity({
    actor: check.profile,
    action: "careers.tags_update",
    category: "careers",
    summary: `Updated the candidate tag list (${r.tags.length} tags)`,
    target: { type: "settings", label: "Candidate tags" },
    reason: "Managing candidate tags",
    details: { before, after: r.tags },
    request,
  });
  return NextResponse.json({ tags: r.tags });
}
