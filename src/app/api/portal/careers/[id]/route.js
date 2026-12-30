import { NextResponse } from "next/server";
import { requireServerPermission } from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";
import { updateApplication, getApplication } from "@/lib/careers/applications";
import { logActivity, cleanReason } from "@/lib/activity/log";
import { APPLICATION_STATUSES } from "@/sanity/schemas/jobApplication";

const STATUSES = APPLICATION_STATUSES.map((s) => s.value);

// Staff with careers.manage set an application's status and HR notes.
export async function PATCH(request, { params }) {
  const check = await requireServerPermission(PERMISSIONS.CAREERS_MANAGE);
  if (!check.authorized) {
    return NextResponse.json({ error: check.error }, { status: check.status });
  }

  const body = await request.json().catch(() => ({}));
  const status = typeof body.status === "string" ? body.status : undefined;
  const notes = typeof body.notes === "string" ? body.notes.trim() : undefined;
  if (status && !STATUSES.includes(status)) {
    return NextResponse.json({ error: "Unknown status." }, { status: 400 });
  }
  if (notes !== undefined && notes.length > 5000) {
    return NextResponse.json(
      { error: "Keep notes under 5,000 characters." },
      { status: 400 }
    );
  }

  const { id } = await params;
  const by = check.profile.full_name || check.profile.email;
  try {
    const appId = decodeURIComponent(id);
    const before = await getApplication(appId);
    const updated = await updateApplication(appId, { status, notes }, by);
    if (!updated)
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    const changed = [];
    if (status && status !== before?.status)
      changed.push(`status ${before?.status ?? "new"} to ${status}`);
    if (notes !== undefined && notes !== (before?.notes ?? ""))
      changed.push("HR notes");
    if (changed.length) {
      const why = cleanReason(body.reason);
      await logActivity({
        actor: check.profile,
        action: "careers.application_update",
        category: "careers",
        summary: `Updated the application from ${before?.fullName} for ${before?.jobTitle}: ${changed.join(", ")}`,
        target: {
          type: "application",
          id: appId,
          label: `${before?.fullName} (${before?.jobTitle})`,
        },
        reason: why ?? "Reviewing applicants",
        reasonSource: why ? "user" : "system",
        details: {
          before: { status: before?.status, notes: before?.notes ?? "" },
          after: { status: updated.status, notes: updated.notes ?? "" },
        },
        request,
      });
    }
    return NextResponse.json({
      ok: true,
      status: updated.status,
      notes: updated.notes ?? "",
    });
  } catch (err) {
    console.error("[portal:careers] update failed:", err?.message || err);
    return NextResponse.json(
      { error: "Could not save. Try again." },
      { status: 500 }
    );
  }
}
