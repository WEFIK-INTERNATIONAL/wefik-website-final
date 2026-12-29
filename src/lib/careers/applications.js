import "server-only";
import { randomUUID } from "node:crypto";
import { serverClient } from "@/sanity/lib/client";
import { canonical } from "@/lib/seo";
import { PORTAL_URL } from "@/lib/portal/url";

// Applications live in Sanity under private IDs. Every read and write here
// uses the server's token; nothing in this file is reachable from a browser.

export const PRIVATE_PREFIX = "applications.";
const DUPLICATE_DAYS = 30;

export const isApplicationStoreConfigured = () =>
  Boolean(serverClient && process.env.SANITY_API_TOKEN);

const FIELDS = `_id, _updatedAt, jobTitle, "jobSlug": job->slug.current, status, notes,
  fullName, email, phone, portfolioUrl, resumeUrl, resume, message, source, appliedAt, history`;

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

export function createApplication({ job, fields, resume }) {
  const _id = `${PRIVATE_PREFIX}${randomUUID()}`;
  const now = new Date().toISOString();
  return serverClient.create({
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
    source: "Website form",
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
}

/** Applications for the portal, newest first, with optional filters. */
export function listApplications({ job, status } = {}) {
  const filters = ['_type == "jobApplication"'];
  if (job) filters.push("job->slug.current == $job");
  if (status) filters.push("status == $status");
  return serverClient.fetch(
    `*[${filters.join(" && ")}] | order(appliedAt desc)[0...500]{ ${FIELDS} }`,
    { job: job ?? "", status: status ?? "" }
  );
}

/** Counts per job and status, for the portal summary. */
export function applicationSummary() {
  return serverClient.fetch(`{
    "jobs": *[_type == "jobOpening"] | order(postedAt desc){
      title, "slug": slug.current, isOpen, closesAt, linkedinUrl,
      "total": count(*[_type == "jobApplication" && job._ref == ^._id]),
      "fresh": count(*[_type == "jobApplication" && job._ref == ^._id && status == "new"]),
      "shortlisted": count(*[_type == "jobApplication" && job._ref == ^._id && status in ["shortlisted","interviewing","offered"]])
    },
    "total": count(*[_type == "jobApplication"]),
    "byStatus": *[_type == "jobApplication"].status
  }`);
}

export function getApplication(id) {
  return serverClient.fetch(
    `*[_type == "jobApplication" && _id == $id][0]{ ${FIELDS} }`,
    { id }
  );
}

/** Sets status and/or notes, and records who changed what. */
export async function updateApplication(id, { status, notes }, by) {
  const current = await getApplication(id);
  if (!current) return null;
  const set = {};
  const changes = [];
  if (status && status !== current.status) {
    set.status = status;
    changes.push(`Status: ${current.status ?? "new"} → ${status}`);
  }
  if (typeof notes === "string" && notes !== (current.notes ?? "")) {
    set.notes = notes;
    changes.push("Notes updated");
  }
  if (!changes.length) return current;
  const at = new Date().toISOString();
  return serverClient
    .patch(id)
    .set(set)
    .setIfMissing({ history: [] })
    .append(
      "history",
      changes.map((change) => ({
        _key: randomUUID().slice(0, 12),
        at,
        by,
        change,
      }))
    )
    .commit();
}

export const careersPageUrl = (slug) => canonical(`/careers/${slug}`);
