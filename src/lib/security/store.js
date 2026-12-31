import "server-only";
import { randomUUID } from "node:crypto";
import { serverClient } from "@/sanity/lib/client";
import { getResend } from "@/lib/resend";
import { teamEmail, telegramAlert } from "@/lib/leads/channels";
import { AFFECTED_ASSETS } from "./assets.js";
import {
  SEVERITIES,
  DISCLOSURE_STATES,
  SECURITY_EMAIL,
  labelOf,
} from "./report.js";

const env = (k) => process.env[k]?.trim() || "";
export const PRIVATE_PREFIX = "security-reports.";

export const isReportStoreConfigured = () =>
  Boolean(serverClient && env("SANITY_API_TOKEN"));

/** Saves a report as a private Sanity document. Returns the saved doc. */
export function saveReport(fields, reference, evidence) {
  return serverClient.create({
    _id: `${PRIVATE_PREFIX}${randomUUID()}`,
    _type: "securityReport",
    reference,
    status: "new",
    title: fields.title,
    asset: fields.asset,
    assetLabel: labelOf(AFFECTED_ASSETS, fields.asset),
    assetUrl: fields.assetUrl,
    vulnType: fields.vulnType,
    severity: labelOf(SEVERITIES, fields.severity),
    cvss: fields.cvss || undefined,
    description: fields.description,
    steps: fields.steps,
    impact: fields.impact,
    pocUrl: fields.pocUrl || undefined,
    fix: fields.fix || undefined,
    disclosure: labelOf(DISCLOSURE_STATES, fields.disclosure),
    evidence: evidence || undefined,
    name: fields.name || undefined,
    email: fields.email,
    credit: fields.credit || undefined,
    profileUrl: fields.profileUrl || undefined,
    submittedAt: new Date().toISOString(),
  });
}

/** The plain-text summary the team receives. */
export function reportText(f, reference, evidenceNote) {
  return [
    `Reference: ${reference}`,
    `Affected: ${labelOf(AFFECTED_ASSETS, f.asset)} — ${f.assetUrl}`,
    `Type: ${f.vulnType}`,
    `Reporter's severity: ${labelOf(SEVERITIES, f.severity)}${f.cvss ? ` (${f.cvss})` : ""}`,
    `Disclosure: ${labelOf(DISCLOSURE_STATES, f.disclosure)}`,
    "",
    "DESCRIPTION",
    f.description,
    "",
    "STEPS TO REPRODUCE",
    f.steps,
    "",
    "IMPACT",
    f.impact,
    f.pocUrl ? `\nProof of concept: ${f.pocUrl}` : null,
    f.fix ? `\nSUGGESTED FIX\n${f.fix}` : null,
    evidenceNote ? `\n${evidenceNote}` : null,
    "",
    `Reporter: ${f.name || "(no name)"} <${f.email}>`,
    f.credit ? `Credit as: ${f.credit}` : null,
    f.profileUrl ? `Profile: ${f.profileUrl}` : null,
  ]
    .filter((l) => l !== null)
    .join("\n");
}

/** Alerts the team and acknowledges the reporter. Never throws. */
export async function notifyReport(fields, reference, evidenceNote) {
  const sev = labelOf(SEVERITIES, fields.severity);
  const alert = {
    title: "🛡️ New security report",
    to: SECURITY_EMAIL,
    subject: `[Security ${sev}] ${reference}: ${fields.title}`.slice(0, 200),
    serviceLabel: "Product",
    service: labelOf(AFFECTED_ASSETS, fields.asset),
    name: fields.name || fields.credit || "Security researcher",
    email: fields.email,
    source: "wefik.in/security",
    message: reportText(fields, reference, evidenceNote),
  };
  return Promise.all([
    teamEmail(alert),
    telegramAlert({
      ...alert,
      message: `${reference} · ${sev} · ${fields.title}`,
    }),
    acknowledge(fields, reference),
  ]);
}

async function acknowledge(f, reference) {
  if (!env("RESEND_API_KEY") || !env("SUPPORT_FROM_EMAIL"))
    return { channel: "reporter", status: "skipped" };
  try {
    const { error } = await getResend().emails.send({
      from: env("SUPPORT_FROM_EMAIL"),
      to: f.email,
      replyTo: SECURITY_EMAIL,
      subject: `We received your security report (${reference})`,
      text: [
        `Hi${f.name ? ` ${f.name.split(" ")[0]}` : ""},`,
        "",
        `Thank you for reporting "${f.title}" to WEFIK. Your reference is ${reference}.`,
        "",
        "What happens next:",
        "• We will confirm we have started looking within 3 business days.",
        "• We will share our assessment and severity within 10 business days.",
        "• We will keep you updated until it is fixed.",
        "",
        "Please keep the details private until we tell you the issue is fixed,",
        "and quote the reference above if you reply or send more information.",
        "",
        "WEFIK Security",
        "https://www.wefik.in/security",
      ].join("\n"),
    });
    if (error) throw new Error(error.message);
    return { channel: "reporter", status: "sent" };
  } catch (e) {
    return { channel: "reporter", status: "failed", error: e.message };
  }
}
