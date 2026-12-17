import { SEO } from "@/lib/seo";

// Google for Jobs values for the CMS "type" field.
export const EMPLOYMENT_TYPES = {
  "Full-time": "FULL_TIME",
  "Part-time": "PART_TIME",
  Contract: "CONTRACTOR",
  Internship: "INTERN",
};

// "a" or "an" before a job title.
const article = (t) => (/^[aeiou]/i.test(String(t)) ? "an" : "a");

const escapeHtml = (t) =>
  String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Full job text for the JobPosting description (Google shows it as HTML).
export function jobDescriptionHtml(job) {
  const list = (title, items) =>
    items?.length
      ? `<h3>${title}</h3><ul>${items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`
      : "";
  return [
    job.description
      ? `<p>${escapeHtml(job.description)}</p>`
      : `<p>Join ${SEO.siteName} as ${article(job.title)} ${escapeHtml(job.title)}.</p>`,
    list("Responsibilities", job.responsibilities),
    list("Requirements", job.requirements),
  ].join("");
}
