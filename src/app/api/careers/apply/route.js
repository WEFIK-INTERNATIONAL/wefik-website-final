import { NextResponse } from "next/server";
import {
  applicationSubmissionSchema,
  REF_CODE,
} from "@/lib/validation/careers";
import { checkRateLimit } from "@/lib/ai/ratelimit";
import {
  detectResumeType,
  compressResume,
  MAX_RESUME_BYTES,
} from "@/lib/careers/resume";
import { isStorageConfigured, uploadResume } from "@/lib/careers/cloudinary";
import {
  isApplicationStoreConfigured,
  getOpenJob,
  hasRecentApplication,
  createApplication,
  resumePortalLink,
} from "@/lib/careers/applications";
import { notifyNewApplication, HR_EMAIL } from "@/lib/careers/notify";

export const runtime = "nodejs";
export const maxDuration = 30;

const fail = (status, error) =>
  NextResponse.json({ success: false, error }, { status });
const FALLBACK = `If this keeps happening, email your resume to ${HR_EMAIL} with the job title in the subject.`;

/**
 * POST multipart/form-data: the application fields, jobSlug, and an optional
 * "resume" file (PDF, DOCX or DOC, up to 4 MB). A file or a resume link is
 * required. "company" is a hidden field people never fill in (spam trap).
 */
export async function POST(request) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return fail(400, `The upload could not be read. ${FALLBACK}`);
  }

  // Bots fill every field; people never see this one. Answer as if it worked.
  if (String(form.get("company") ?? "").trim())
    return NextResponse.json({ success: true });

  const text = (k) => (typeof form.get(k) === "string" ? form.get(k) : "");
  const parsed = applicationSubmissionSchema.safeParse({
    fullName: text("fullName"),
    email: text("email"),
    phone: text("phone"),
    portfolioUrl: text("portfolioUrl"),
    resumeUrl: text("resumeUrl"),
    message: text("message"),
    jobSlug: text("jobSlug"),
  });
  if (!parsed.success)
    return fail(400, "Please check the form fields and try again.");
  const fields = parsed.data;

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = await checkRateLimit("careers", ip);
  if (!limit.success)
    return fail(
      429,
      "Too many submissions. Please wait a minute and try again."
    );

  if (!isApplicationStoreConfigured()) {
    return fail(
      503,
      `Online applications are paused for a moment. Please email your resume to ${HR_EMAIL}.`
    );
  }

  const file = form.get("resume");
  const hasFile = file && typeof file === "object" && file.size > 0;
  if (!hasFile && !fields.resumeUrl)
    return fail(400, "Please attach your resume or paste a link to it.");

  try {
    const job = await getOpenJob(fields.jobSlug);
    if (!job) return fail(404, "This role is no longer taking applications.");
    if (await hasRecentApplication(job._id, fields.email)) {
      return fail(
        409,
        `You have already applied for this role. To update your application, email ${HR_EMAIL}.`
      );
    }

    let resume;
    if (hasFile) {
      if (file.size > MAX_RESUME_BYTES)
        return fail(
          413,
          "Your resume is larger than 4 MB. Please upload a smaller file or paste a link."
        );
      const original = Buffer.from(await file.arrayBuffer());
      const type = detectResumeType(original, file.name);
      if (!type)
        return fail(
          415,
          "Please upload your resume as a PDF or Word document."
        );
      if (!isStorageConfigured()) {
        return fail(
          503,
          `Resume uploads are paused for a moment. Paste a link to your resume instead, or email it to ${HR_EMAIL}.`
        );
      }
      const compressed = await compressResume(original, type);
      const stored = await uploadResume(compressed, type);
      resume = {
        fileName: String(file.name || `resume.${type.ext}`).slice(0, 120),
        format: type.ext,
        bytes: stored.bytes ?? compressed.length,
        originalBytes: original.length,
        publicId: stored.publicId,
      };
    }

    // Who recommended us; a code that is not right is simply left out.
    const ref = REF_CODE.test(text("ref")) ? text("ref") : undefined;
    const doc = await createApplication({ job, fields, resume, ref });
    const results = await notifyNewApplication({
      job,
      fields,
      resumeLink: resume || fields.resumeUrl ? resumePortalLink(doc._id) : null,
    });
    console.info(
      "[careers] application",
      doc._id,
      results.map((r) => `${r.channel}:${r.status}`).join(" ")
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[careers] apply failed:", err?.message || err);
    return fail(
      500,
      `Something went wrong while sending your application. ${FALLBACK}`
    );
  }
}
