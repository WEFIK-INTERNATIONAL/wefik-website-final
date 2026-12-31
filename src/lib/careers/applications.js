import "server-only";
import { randomUUID } from "node:crypto";
import { serverClient } from "@/sanity/lib/client";
import { canonical } from "@/lib/seo";
import { PORTAL_URL } from "@/lib/portal/url";
import { cached, invalidate } from "@/lib/cache";
import { normalizeApp } from "./model";

// Applications live in Sanity under private IDs. Every read and write here
// uses the server's token; nothing in this file is reachable from a browser.

export const PRIVATE_PREFIX = "applications.";
const DUPLICATE_DAYS = 30;

export const isApplicationStoreConfigured = () =>
  Boolean(serverClient && process.env.SANITY_API_TOKEN);

const FIELDS = `_id, _updatedAt, jobTitle, "jobSlug": job->slug.current, status, notes,
  fullName, email, phone, portfolioUrl, resumeUrl, resume, message, source, ref, appliedAt, history,
  rejectReason, rejectNote, archived, archivedAt, tags, ratings`;
const SETTINGS_ID = "careers.settings";
const LIST_KEY = "careers:list:v3";
const SUMMARY_KEY = "careers:summary";
export const clearCareersCache = () => invalidate(LIST_KEY, SUMMARY_KEY);

/** An open job by slug, or null (closed, past its closing date, or unknown). */
export function getOpenJob(slug) {
  return serverClient.fetch(
    `*[_type == "jobOpening" && slug.current == $slug && isOpen == true
       && (!defined(closesAt) || closesAt >= $today)][0]{ _id, title, "slug": slug.current }`,
    { slug, today: new Date().toISOString().slice(0, 10) }
  );
}

/** Whether this email already applied for this job in the last 30 days. */
export async function hasRecentApplication(jobId, email) {
  const since = new Date(Date.now() - DUPLICATE_DAYS * 864e5).toISOString();
  const n = await serverClient.fetch(
    `count(*[_type == "jobApplication" && job._ref == $jobId && lower(email) == $email && appliedAt > $since])`,
    { jobId, email: email.toLowerCase(), since }
  );
  return n > 0;
}

export const resumePortalLink = (id) =>
  `${PORTAL_URL || "https://portal.wefik.in"}/portal/careers/${encodeURIComponent(id)}/resume`;

export async function createApplication({ job, fields, resume, ref }) {
  const _id = `${PRIVATE_PREFIX}${randomUUID()}`;
  const now = new Date().toISOString();
  const created = await serverClient.create({
    _id,
    _type: "jobApplication",
    job: { _type: "reference", _ref: job._id, _weak: true },
    jobTitle: job.title,
    status: "new",
    fullName: fields.fullName,
    email: fields.email.toLowerCase(),
    phone: fields.phone || undefined,
    portfolioUrl: fields.portfolioUrl || undefined,
    resumeUrl: fields.resumeUrl || undefined,
    resume: resume || undefined,
    resumeLink: resume || fields.resumeUrl ? resumePortalLink(_id) : undefined,
    message: fields.message,
    source: ref ? "Referral link" : "Website form",
    ref: ref || undefined,
    appliedAt: now,
    history: [
      {
        _key: randomUUID().slice(0, 12),
        at: now,
        by: "Applicant",
        change: "Applied on wefik.in",
      },
    ],
  });
  await clearCareersCache();
  return created;
}

/** Every application (archived included), newest first; filtered in the portal. */
export function listApplications() {
  return cached(LIST_KEY, 60, async () =>
    (
      await serverClient.fetch(
        `*[_type == "jobApplication"] | order(appliedAt desc)[0...2000]{ ${FIELDS} }`
      )
    ).map(normalizeApp)
  );
}

/** Roles with counts, for the portal summary. */
export function applicationSummary() {
  return cached(SUMMARY_KEY, 60, () =>
    serverClient.fetch(`{
      "jobs": *[_type == "jobOpening"] | order(postedAt desc){
        title, "slug": slug.current, isOpen, closesAt, linkedinUrl,
        "total": count(*[_type == "jobApplication" && job._ref == ^._id && archived != true]),
        "fresh": count(*[_type == "jobApplication" && job._ref == ^._id && archived != true && status == "new"]),
        "shortlisted": count(*[_type == "jobApplication" && job._ref == ^._id && archived != true && status in ["shortlisted","interviewing","offered"]])
      }
    }`)
  );
}

/** The tag list admins manage. */
export async function getTagList() {
  const doc = await serverClient.fetch(`*[_id == $id][0]{ tags }`, {
    id: SETTINGS_ID,
  });
  return doc?.tags ?? [];
}

export async function setTagList(tags) {
  await serverClient.createIfNotExists({
    _id: SETTINGS_ID,
    _type: "careersSettings",
    tags: [],
  });
  await serverClient.patch(SETTINGS_ID).set({ tags }).commit();
  await clearCareersCache();
  return tags;
}

/** Permanently removes an application document. */
export async function deleteApplication(id) {
  await serverClient.delete(id);
  await clearCareersCache();
}

/** Rejected or withdrawn applications not changed since `before` (ISO). */
export function listStaleApplications(before) {
  return serverClient.fetch(
    `*[_type == "jobApplication" && status in ["rejected","withdrawn"] && _updatedAt < $before]{ ${FIELDS} }`,
    { before }
  );
}

export async function getApplication(id) {
  const a = await serverClient.fetch(
    `*[_type == "jobApplication" && _id == $id][0]{ ${FIELDS} }`,
    { id }
  );
  return a ? normalizeApp(a) : null;
}

/**
 * Applies a change and records it in the application's own history.
 * patch: { status?, notes?, rejectReason?, rejectNote?, archived?, tags?, ratings? }
 * changes: plain-language lines for the history, e.g. "Status: new → shortlisted".
 */
export async function updateApplication(id, patch, by, changes) {
  const current = await getApplication(id);
  if (!current) return null;
  const set = {};
  const unset = [];
  const lines = changes ? [...changes] : [];
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) continue;
    if (v === null) unset.push(k);
    else set[k] = v;
  }
  if (!changes) {
    if (set.status && set.status !== current.status)
      lines.push(`Status: ${current.status ?? "new"} → ${set.status}`);
    if (typeof set.notes === "string" && set.notes !== (current.notes ?? ""))
      lines.push("Notes updated");
  }
  if (!Object.keys(set).length && !unset.length) return current;
  const at = new Date().toISOString();
  let tx = serverClient.patch(id).set(set);
  if (unset.length) tx = tx.unset(unset);
  if (lines.length) {
    tx = tx.setIfMissing({ history: [] }).append(
      "history",
      lines.map((change) => ({
        _key: randomUUID().slice(0, 12),
        at,
        by,
        change,
      }))
    );
  }
  const saved = await tx.commit();
  await clearCareersCache();
  return saved;
}

export const careersPageUrl = (slug) => canonical(`/careers/${slug}`);

/** A candidate HR enters by hand (LinkedIn, email, referral, walk-in). */
export async function createManualApplication({
  job,
  fields,
  source,
  by,
  ref,
}) {
  const _id = `${PRIVATE_PREFIX}${randomUUID()}`;
  const now = new Date().toISOString();
  const created = await serverClient.create({
    _id,
    _type: "jobApplication",
    ...(job && { job: { _type: "reference", _ref: job._id, _weak: true } }),
    jobTitle: job?.title ?? "General application",
    status: "new",
    fullName: fields.fullName,
    email: fields.email.toLowerCase(),
    phone: fields.phone || undefined,
    portfolioUrl: fields.portfolioUrl || undefined,
    resumeUrl: fields.resumeUrl || undefined,
    resumeLink: fields.resumeUrl ? resumePortalLink(_id) : undefined,
    message: fields.message || undefined,
    notes: fields.notes || undefined,
    source,
    ref: ref || undefined,
    appliedAt: fields.appliedAt || now,
    tags: [],
    ratings: [],
    history: [
      {
        _key: randomUUID().slice(0, 12),
        at: now,
        by,
        change: `Added by ${by} (${source})`,
      },
    ],
  });
  await clearCareersCache();
  return normalizeApp(created);
}

/** Any job by slug, open or closed (staff may add candidates to closed roles). */
export function getJobBySlugForStaff(slug) {
  return serverClient.fetch(
    `*[_type == "jobOpening" && slug.current == $slug][0]{ _id, title }`,
    { slug }
  );
}

/** Whether this email is already a candidate for this role. */
export async function findDuplicate(email, jobTitle) {
  return serverClient.fetch(
    `*[_type == "jobApplication" && lower(email) == $email && jobTitle == $jobTitle][0]{ _id, fullName }`,
    { email: email.toLowerCase(), jobTitle }
  );
}
