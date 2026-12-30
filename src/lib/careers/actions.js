import "server-only";
import {
  getApplication,
  updateApplication,
  deleteApplication,
  getTagList,
} from "./applications";
import { deleteResume } from "./cloudinary";
import { sendRejectionEmail } from "./notify";
import { APPLICATION_STATUSES } from "@/sanity/schemas/jobApplication";
import {
  rejection,
  pickTags,
  validScore,
  applyRating,
  reasonTitle,
  deletionRecord,
} from "./model";
import { logActivity, cleanReason } from "@/lib/activity/log";

// The careers actions shared by the single-candidate and bulk endpoints.
// Each validates, saves, records history on the candidate and logs activity.

const STATUSES = APPLICATION_STATUSES.map((s) => s.value);
const label = (a) => `${a.fullName} (${a.jobTitle})`;
const statusTitle = (v) =>
  APPLICATION_STATUSES.find((s) => s.value === v)?.title ?? v;

/**
 * body: { status?, notes?, reject?: {reason, note, email}, archived?, tags?, rating?, reason? }
 * Returns { app } or { error, status }.
 */
export async function changeApplication(id, body, actor, request) {
  const app = await getApplication(id);
  if (!app) return { error: "Application not found.", status: 404 };
  const by = actor.full_name || actor.email;
  const patch = {};
  const lines = [];
  const facts = {};
  let emailed = false;

  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status))
      return { error: "Unknown stage.", status: 400 };
    if (body.status === "rejected" && app.status !== "rejected") {
      const r = rejection(body.reject);
      if (r.error) return { error: r.error, status: 400 };
      patch.rejectReason = r.reason;
      patch.rejectNote = r.note || null;
      facts.reject = { reason: r.reason, email: r.email };
      if (r.email) emailed = true;
      lines.push(
        `Rejected: ${reasonTitle(r.reason)}${r.email ? " (email sent)" : ""}`
      );
    } else if (body.status !== app.status) {
      if (app.status === "rejected") {
        patch.rejectReason = null;
        patch.rejectNote = null;
      }
      lines.push(
        `Stage: ${statusTitle(app.status ?? "new")} → ${statusTitle(body.status)}`
      );
    }
    if (body.status !== app.status) patch.status = body.status;
  }
  if (typeof body.notes === "string") {
    const n = body.notes.trim();
    if (n.length > 5000)
      return { error: "Keep notes under 5,000 characters.", status: 400 };
    if (n !== (app.notes ?? "")) {
      patch.notes = n;
      lines.push("Notes updated");
    }
  }
  if (
    typeof body.archived === "boolean" &&
    body.archived !== Boolean(app.archived)
  ) {
    patch.archived = body.archived;
    patch.archivedAt = body.archived ? new Date().toISOString() : null;
    lines.push(body.archived ? "Archived" : "Restored from archive");
  }
  if (body.tags !== undefined) {
    const t = pickTags(body.tags, await getTagList());
    if (t.error) return { error: t.error, status: 400 };
    const before = app.tags ?? [];
    if (t.tags.join("|") !== before.join("|")) {
      patch.tags = t.tags;
      lines.push(`Tags: ${t.tags.join(", ") || "none"}`);
      facts.tags = { before, after: t.tags };
    }
  }
  if (body.rating !== undefined) {
    const score = Number(body.rating);
    if (score !== 0 && !validScore(score))
      return { error: "Rate from 1 to 5 stars.", status: 400 };
    patch.ratings = applyRating(app.ratings ?? [], {
      byId: actor.id,
      byName: by,
      score,
    });
    lines.push(score ? `Rated ${score}/5 by ${by}` : `Rating removed by ${by}`);
  }

  if (!lines.length) return { app };
  const saved = await updateApplication(id, patch, by, lines);
  if (emailed) facts.email_sent = await sendRejectionEmail(app);

  const why = cleanReason(body.reason);
  await logActivity({
    actor,
    action:
      patch.archived === true
        ? "careers.archive"
        : patch.archived === false
          ? "careers.restore"
          : patch.status === "rejected"
            ? "careers.reject"
            : "careers.application_update",
    category: "careers",
    summary: `${lines.join("; ")} — ${label(app)}`,
    target: { type: "application", id, label: label(app) },
    reason:
      why ??
      (facts.reject
        ? reasonTitle(facts.reject.reason)
        : "Reviewing applicants"),
    reasonSource: why ? "user" : "system",
    details: {
      before: { status: app.status, archived: Boolean(app.archived) },
      after: { status: saved.status, archived: Boolean(saved.archived) },
      ...facts,
      notes_changed: "notes" in patch,
    },
    request,
  });
  return { app: saved };
}

/** Permanently deletes a candidate and their resume. reason is required. */
export async function removeApplication(
  id,
  reasonText,
  actor,
  request,
  { system = false } = {}
) {
  const reason = system ? reasonText : cleanReason(reasonText);
  if (!reason)
    return {
      error: "Give a reason for deleting (at least 3 characters).",
      status: 400,
    };
  const app = await getApplication(id);
  if (!app) return { ok: true, already: true };
  const resumeGone = await deleteResume(app.resume?.publicId);
  if (!resumeGone)
    return {
      error:
        "The resume file couldn't be deleted, so nothing was removed. Try again.",
      status: 502,
    };
  await deleteApplication(id);
  await logActivity({
    actor,
    action: system ? "careers.retention_delete" : "careers.delete",
    category: "careers",
    summary: system
      ? `Automatically deleted a ${app.status} application for ${app.jobTitle} (retention period ended)`
      : `Permanently deleted an application for ${app.jobTitle}`,
    target: { type: "application", id, label: app.jobTitle },
    reason,
    reasonSource: system ? "system" : "user",
    details: deletionRecord(app),
    request,
  });
  return { ok: true };
}
