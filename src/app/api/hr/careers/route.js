import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import * as z from "zod";
import { askLms } from "@/lib/learning/certificates";
import { changeApplication } from "@/lib/careers/actions";
import { listJobs, saveJob } from "@/lib/careers/jobs";
import {
  listApplications,
  getApplication,
  getOpenJob,
  findDuplicate,
  createManualApplication,
} from "@/lib/careers/applications";
import {
  isStorageConfigured,
  resumeDownloadUrl,
} from "@/lib/careers/cloudinary";
import { tellReferred } from "@/lib/careers/notify";
import { REF_CODE } from "@/lib/validation/careers";
import { logActivity } from "@/lib/activity/log";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const json = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
const fail = (status, error) => json({ error }, status);

const APP_ID = z.string().regex(/^applications\.[0-9a-zA-Z-]{1,60}$/);
const person = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().max(254).optional(),
});
const link = z
  .string()
  .trim()
  .max(500)
  .regex(/^https?:\/\//i)
  .or(z.literal(""))
  .nullish()
  .transform((v) => v || null);
const lines = z
  .array(z.string().trim().max(500))
  .max(40)
  .default([])
  .transform((l) => l.filter(Boolean));
const ASK = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("jobs") }),
  z.object({ kind: z.literal("board") }),
  z.object({ kind: z.literal("referred") }),
  z.object({ kind: z.literal("resume"), id: APP_ID, by: person }),
  z.object({
    kind: z.literal("change"),
    id: APP_ID,
    by: person,
    // Only these: ratings belong to portal accounts.
    body: z.object({
      status: z.string().max(30).optional(),
      notes: z.string().max(5000).optional(),
      archived: z.boolean().optional(),
      reject: z
        .object({
          reason: z.string().max(40),
          note: z.string().max(1000).optional(),
          email: z.boolean().optional(),
        })
        .optional(),
    }),
  }),
  z.object({
    kind: z.literal("refer"),
    jobSlug: z.string().regex(/^[a-z0-9-]{1,200}$/),
    ref: z.string().regex(REF_CODE),
    by: person,
    fields: z.object({
      fullName: z.string().trim().min(2).max(100),
      email: z.string().trim().email().max(254),
      phone: z.string().trim().max(30).optional(),
      portfolioUrl: link,
      message: z.string().trim().max(2000).optional(),
    }),
  }),
  z.object({
    kind: z.literal("job"),
    by: person,
    job: z.object({
      slug: z
        .string()
        .regex(/^[a-z0-9-]{1,200}$/)
        .optional(),
      title: z.string().trim().min(3).max(120),
      type: z.enum(["Full-time", "Part-time", "Contract", "Internship"]),
      location: z.enum(["Remote", "On-site", "Hybrid"]),
      description: z.string().trim().max(5000).default(""),
      responsibilities: lines,
      requirements: lines,
      closesAt: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .or(z.literal(""))
        .nullish()
        .transform((v) => v || null),
      isOpen: z.boolean().default(true),
    }),
  }),
]);

/**
 * POST { word, ask }: a question from the HR portal's server. `word` is a random
 * word it has just made. Only the HR server can confirm it, together with the
 * fingerprint of this very question, so nobody else can ask here and nobody can
 * change what was asked. Who may ask what is decided by the HR portal.
 */
export async function POST(request) {
  const { word, ask: text } = await request.json().catch(() => ({}));
  if (
    typeof word !== "string" ||
    !/^[0-9a-f]{64}$/.test(word) ||
    typeof text !== "string" ||
    text.length > 60_000
  )
    return fail(400, "Bad request.");
  try {
    const answer = await askLms(`hr-link/confirm/${word}`);
    const sha = createHash("sha256").update(text).digest("hex");
    if (answer?.confirmed !== true || answer.sha !== sha)
      return fail(403, "Forbidden.");
  } catch (err) {
    console.error("[hr:careers] confirm:", err?.message || err);
    return fail(502, "Unavailable right now.");
  }
  let ask;
  try {
    ask = ASK.parse(JSON.parse(text));
  } catch {
    return fail(400, "Check the fields and try again.");
  }
  try {
    return await answerAsk(ask, request);
  } catch (err) {
    console.error("[hr:careers]", ask.kind, err?.message || err);
    return fail(500, "The website could not do this right now. Try again.");
  }
}

const actorOf = (by) => ({
  id: null,
  full_name: by.name,
  email: by.email ?? null,
  role: "hr portal",
});

async function answerAsk(ask, request) {
  if (ask.kind === "jobs") return json({ jobs: await listJobs() });

  if (ask.kind === "board")
    return json({
      apps: (await listApplications()).map((a) => ({
        id: a._id,
        fullName: a.fullName,
        email: a.email,
        phone: a.phone,
        jobTitle: a.jobTitle,
        jobSlug: a.jobSlug,
        status: a.status,
        appliedAt: a.appliedAt,
        message: a.message,
        notes: a.notes,
        source: a.source,
        ref: a.ref,
        archived: a.archived,
        tags: a.tags,
        portfolioUrl: a.portfolioUrl,
        rejectReason: a.rejectReason,
        hasResume: Boolean(a.resume?.publicId || a.resumeUrl),
        history: (a.history ?? []).map(({ at, by, change }) => ({
          at,
          by,
          change,
        })),
      })),
    });

  if (ask.kind === "referred")
    return json({
      apps: (await listApplications())
        .filter((a) => a.ref)
        .map((a) => ({
          id: a._id,
          ref: a.ref,
          firstName: a.fullName.split(/\s+/)[0],
          jobTitle: a.jobTitle,
          jobSlug: a.jobSlug,
          status: a.status,
          appliedAt: a.appliedAt,
        })),
    });

  if (ask.kind === "change") {
    const r = await changeApplication(
      ask.id,
      ask.body,
      actorOf(ask.by),
      request
    );
    return r.error ? fail(r.status, r.error) : json({ ok: true });
  }

  if (ask.kind === "resume") {
    const app = await getApplication(ask.id);
    const url =
      app?.resume?.publicId && isStorageConfigured()
        ? resumeDownloadUrl(app.resume.publicId)
        : /^https?:\/\//i.test(app?.resumeUrl ?? "")
          ? app.resumeUrl
          : null;
    if (!url) return fail(404, "There is no resume for this candidate.");
    await logActivity({
      actor: actorOf(ask.by),
      action: "careers.resume_open",
      category: "careers",
      summary: `Opened the resume of ${app.fullName} (${app.jobTitle}) from the HR portal`,
      target: { type: "application", id: ask.id, label: app.jobTitle },
      reason: "Reviewing the application",
      request,
    });
    return json({ url });
  }

  if (ask.kind === "refer") {
    const job = await getOpenJob(ask.jobSlug);
    if (!job) return fail(404, "This job is no longer open.");
    if (await findDuplicate(ask.fields.email, job.title))
      return fail(409, "This person has already applied for this job.");
    const app = await createManualApplication({
      job,
      fields: ask.fields,
      source: "Referral",
      ref: ask.ref,
      by: ask.by.name,
    });
    await tellReferred({ job, fields: ask.fields, by: ask.by.name });
    return json({ id: app._id });
  }

  const saved = await saveJob(ask.job);
  if (!saved) return fail(404, "This job no longer exists.");
  await logActivity({
    actor: actorOf(ask.by),
    action: "careers.job_save",
    category: "careers",
    summary: `${ask.job.slug ? "Changed" : "Added"} the job ${ask.job.title} from the HR portal${ask.job.isOpen ? "" : " (closed)"}`,
    target: { type: "job", id: saved.slug, label: ask.job.title },
    reason: "Hiring",
    request,
  });
  return json(saved);
}
