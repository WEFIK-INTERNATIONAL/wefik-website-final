import { z } from "zod";

// Shared rules for the "Report a security issue" page: what can be reported,
// how a report is checked, and the reference number a reporter gets back.
// Used by the form in the browser and by the API, so both agree.

export const SECURITY_PATH = "/security";
export const SECURITY_EMAIL = "info@wefik.in";

export const VULN_TYPES = [
  "Cross-site scripting (XSS)",
  "SQL / NoSQL / command injection",
  "Authentication or session flaw",
  "Broken access control / IDOR",
  "Cross-site request forgery (CSRF)",
  "Server-side request forgery (SSRF)",
  "Remote code execution",
  "Sensitive data exposure",
  "Security misconfiguration",
  "Business logic flaw",
  "File upload flaw",
  "Open redirect",
  "Other",
];

export const SEVERITIES = [
  {
    value: "critical",
    label: "Critical",
    hint: "Full takeover or mass data exposure",
  },
  {
    value: "high",
    label: "High",
    hint: "Access to other users' data or accounts",
  },
  {
    value: "medium",
    label: "Medium",
    hint: "Limited impact, needs user interaction",
  },
  { value: "low", label: "Low", hint: "Minor impact, hard to exploit" },
  {
    value: "info",
    label: "Informational",
    hint: "Best-practice gap, no direct impact",
  },
];

export const DISCLOSURE_STATES = [
  { value: "private", label: "No, only I know about it" },
  { value: "shared", label: "I've told someone else (e.g. a vendor)" },
  { value: "public", label: "It's already public" },
  { value: "exploited", label: "I believe it's being exploited now" },
];

/** How fast we aim to answer and fix, by severity (shown on the page). */
export const RESPONSE_TARGETS = [
  ["Acknowledge your report", "3 business days"],
  ["First assessment and severity", "10 business days"],
  ["Progress updates", "At least every 14 days"],
  ["Fix a critical issue", "7 days"],
  ["Fix a high issue", "30 days"],
  ["Fix a medium issue", "60 days"],
  ["Fix a low issue", "90 days"],
];

const values = (list) => list.map((x) => (typeof x === "string" ? x : x.value));
const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => !v || /^https?:\/\/\S+$/i.test(v), "Use a full https:// link")
  .optional()
  .default("");
const tick = z.literal("yes", { message: "Please confirm" });

export const reportSchema = z.object({
  name: z.string().trim().max(100).optional().default(""),
  email: z.string().trim().toLowerCase().email().max(254),
  credit: z.string().trim().max(100).optional().default(""),
  profileUrl: optionalUrl,
  asset: z.string().trim().min(1).max(60),
  assetUrl: z.string().trim().min(3).max(500),
  vulnType: z.enum(values(VULN_TYPES)),
  severity: z.enum(values(SEVERITIES)),
  cvss: z.string().trim().max(200).optional().default(""),
  title: z.string().trim().min(8).max(150),
  description: z.string().trim().min(30).max(6000),
  steps: z.string().trim().min(20).max(6000),
  impact: z.string().trim().min(10).max(3000),
  pocUrl: optionalUrl,
  fix: z.string().trim().max(3000).optional().default(""),
  disclosure: z.enum(values(DISCLOSURE_STATES)),
  agreePolicy: tick,
  agreeConduct: tick,
  agreeConfidential: tick,
});

export const labelOf = (list, value) =>
  list.find((x) => x.value === value)?.label ?? value;

/** A short reference a reporter can quote, e.g. SEC-20261231-7K3Q. */
export function makeReference(date = new Date(), rand = Math.random) {
  const day = date.toISOString().slice(0, 10).replaceAll("-", "");
  const abc = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0/O, 1/I
  let tail = "";
  for (let i = 0; i < 4; i++) tail += abc[Math.floor(rand() * abc.length)];
  return `SEC-${day}-${tail}`;
}

// Evidence files: screenshots, a PDF write-up or a plain-text log. The type
// comes from the file's first bytes, never its name.
export const MAX_EVIDENCE_BYTES = 4 * 1024 * 1024;
const EVIDENCE = {
  pdf: { ext: "pdf", mime: "application/pdf" },
  png: { ext: "png", mime: "image/png" },
  jpg: { ext: "jpg", mime: "image/jpeg" },
  txt: { ext: "txt", mime: "text/plain" },
};
const starts = (buf, bytes) => bytes.every((b, i) => buf[i] === b);

export function detectEvidenceType(buf) {
  if (!buf || buf.length < 4) return null;
  if (starts(buf, [0x25, 0x50, 0x44, 0x46])) return EVIDENCE.pdf;
  if (starts(buf, [0x89, 0x50, 0x4e, 0x47])) return EVIDENCE.png;
  if (starts(buf, [0xff, 0xd8, 0xff])) return EVIDENCE.jpg;
  // Plain text: printable UTF-8 with no NUL bytes in the first 8 KB.
  const head = buf.subarray(0, 8192);
  if (head.includes(0)) return null;
  const text = Buffer.from(head).toString("utf8");
  return /[^\x09\x0a\x0d\x20-\x7e\u00a0-\uffff]/.test(text)
    ? null
    : EVIDENCE.txt;
}
