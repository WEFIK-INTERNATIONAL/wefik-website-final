import { NextResponse } from "next/server";
import { z } from "zod";
import { requireServerPermission } from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";
import {
  createManualApplication,
  getJobBySlugForStaff,
  findDuplicate,
} from "@/lib/careers/applications";
import { logActivity } from "@/lib/activity/log";
import { CANDIDATE_SOURCES as SOURCES } from "@/lib/careers/model";

export const dynamic = "force-dynamic";

const url = z.union([
  z.literal(""),
  z
    .string()
    .trim()
    .url()
    .max(500)
    .refine((u) => /^https?:\/\//.test(u), "Use an http(s) link"),
]);
const schema = z.object({
  fullName: z.string().trim().min(2, "Enter the candidate's name").max(100),
  email: z.string().trim().email("Enter a valid email").max(254),
  phone: z.string().trim().max(30).optional().default(""),
  jobSlug: z.string().trim().max(120).optional().default(""),
  source: z.enum(SOURCES),
  portfolioUrl: url.optional().default(""),
  resumeUrl: url.optional().default(""),
  message: z.string().trim().max(5000).optional().default(""),
  notes: z.string().trim().max(5000).optional().default(""),
  appliedAt: z
    .union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)])
    .optional()
    .default(""),
});

// POST: HR adds a candidate who applied outside the website (careers.manage).
export async function POST(request) {
  const check = await requireServerPermission(PERMISSIONS.CAREERS_MANAGE);
  if (!check.authorized)
    return NextResponse.json({ error: check.error }, { status: check.status });
  const parsed = schema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success)
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check the form." },
      { status: 400 }
    );
  const f = parsed.data;
  try {
    const job = f.jobSlug ? await getJobBySlugForStaff(f.jobSlug) : null;
    if (f.jobSlug && !job)
      return NextResponse.json(
        { error: "That role doesn't exist." },
        { status: 400 }
      );
    const dup = await findDuplicate(
      f.email,
      job?.title ?? "General application"
    );
    if (dup)
      return NextResponse.json(
        { error: `${dup.fullName} is already a candidate for this role.` },
        { status: 409 }
      );
    const by = check.profile.full_name || check.profile.email;
    const app = await createManualApplication({
      job,
      fields: {
        ...f,
        appliedAt: f.appliedAt
          ? new Date(`${f.appliedAt}T09:00:00+05:30`).toISOString()
          : "",
      },
      source: f.source,
      by,
    });
    await logActivity({
      actor: check.profile,
      action: "careers.candidate_add",
      category: "careers",
      summary: `Added ${f.fullName} as a candidate for ${app.jobTitle} (from ${f.source})`,
      target: {
        type: "application",
        id: app._id,
        label: `${f.fullName} (${app.jobTitle})`,
      },
      reason: `Candidate applied via ${f.source}`,
      details: { source: f.source, job: app.jobTitle },
      request,
    });
    return NextResponse.json({ app }, { status: 201 });
  } catch (err) {
    console.error("[portal:careers:add]", err?.message || err);
    return NextResponse.json(
      { error: "Couldn't add the candidate. Try again." },
      { status: 500 }
    );
  }
}
