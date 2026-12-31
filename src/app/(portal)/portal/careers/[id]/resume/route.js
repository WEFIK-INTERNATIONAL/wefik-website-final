import { NextResponse } from "next/server";
import { requireServerPermission } from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";
import { getApplication } from "@/lib/careers/applications";
import { logActivity } from "@/lib/activity/log";
import {
  resumeDownloadUrl,
  isStorageConfigured,
} from "@/lib/careers/cloudinary";

export const dynamic = "force-dynamic";

// Opens an applicant's resume for signed-in staff with careers access: a
// download link that Cloudinary honours for 10 minutes, never a public URL.
export async function GET(request, { params }) {
  const check = await requireServerPermission(PERMISSIONS.CAREERS_READ);
  if (!check.authorized) {
    const to = check.passwordChangeRequired
      ? "/portal/password"
      : check.status === 403
        ? "/portal"
        : "/login";
    return NextResponse.redirect(new URL(to, request.url));
  }

  const { id } = await params;
  const app = await getApplication(decodeURIComponent(id)).catch(() => null);
  const headers = {
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
  };
  if (app) {
    await logActivity({
      actor: check.profile,
      action: "careers.resume_open",
      category: "careers",
      summary: `Opened the resume of ${app.fullName} (${app.jobTitle})`,
      target: {
        type: "application",
        id: app._id,
        label: `${app.fullName} (${app.jobTitle})`,
      },
      reason: "Reviewing the application",
      request,
    });
  }

  if (app?.resume?.publicId && isStorageConfigured()) {
    return NextResponse.redirect(resumeDownloadUrl(app.resume.publicId), {
      status: 302,
      headers,
    });
  }
  if (app?.resumeUrl && /^https?:\/\//i.test(app.resumeUrl)) {
    return NextResponse.redirect(app.resumeUrl, { status: 302, headers });
  }
  return new NextResponse("No resume for this application.", {
    status: 404,
    headers,
  });
}
