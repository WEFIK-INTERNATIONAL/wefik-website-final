import "server-only";
import { getResend } from "@/lib/resend";
import { teamEmail, telegramAlert, whatsappAlert } from "@/lib/leads/channels";
import { safeFirstName } from "@/lib/leads/format";

const env = (k) => process.env[k]?.trim() || "";
// All careers email goes to the main inbox for now (forwarded to HR later).
export const HR_EMAIL = "info@wefik.in";

/**
 * Tells the team about a new application on every alert channel that is set
 * up (email to info@wefik.in, Telegram, WhatsApp), and confirms
 * receipt to the applicant. Never throws; returns each channel's result.
 */
export async function notifyNewApplication({ job, fields, resumeLink }) {
  const alert = {
    title: "🧑‍💼 New job application",
    to: HR_EMAIL,
    subject: `New application: ${fields.fullName} · ${job.title}`,
    serviceLabel: "Role",
    service: job.title,
    name: fields.fullName,
    email: fields.email,
    phone: fields.phone,
    source: "Careers page on wefik.in",
    message: [
      fields.message,
      "",
      resumeLink
        ? `Resume and full application: ${resumeLink}`
        : "No resume attached.",
      fields.portfolioUrl
        ? `Portfolio / LinkedIn: ${fields.portfolioUrl}`
        : null,
    ]
      .filter((l) => l !== null)
      .join("\n"),
  };
  const results = await Promise.all([
    teamEmail(alert),
    telegramAlert(alert),
    whatsappAlert(alert),
    confirmToApplicant(job, fields),
  ]);
  return results;
}

async function confirmToApplicant(job, fields) {
  if (!env("RESEND_API_KEY") || !env("SUPPORT_FROM_EMAIL")) {
    return { channel: "applicant", status: "skipped" };
  }
  try {
    const name = safeFirstName(fields.fullName);
    const { error } = await getResend().emails.send({
      from: env("SUPPORT_FROM_EMAIL"),
      to: fields.email,
      replyTo: HR_EMAIL,
      subject: `We received your application: ${job.title}`,
      text: [
        `Hi${name ? ` ${name}` : ""},`,
        "",
        `Thank you for applying for the ${job.title} role at WEFIK. Your application has reached our hiring team.`,
        "We review every application and will contact you if your profile matches the role.",
        "",
        `If you need to add anything, reply to this email or write to ${HR_EMAIL}.`,
        "",
        "WEFIK",
        "https://www.wefik.in/careers",
      ].join("\n"),
    });
    if (error) throw new Error(error.message);
    return { channel: "applicant", status: "sent" };
  } catch (err) {
    console.error("[careers:applicant]", err?.message || err);
    return { channel: "applicant", status: "failed" };
  }
}

/**
 * A short, polite rejection email to the candidate. Sent only when staff tick
 * the box. Never says why (the reason stays internal). Returns true if sent.
 */
export async function sendRejectionEmail(app) {
  if (!env("RESEND_API_KEY") || !env("SUPPORT_FROM_EMAIL") || !app?.email)
    return false;
  const first = safeFirstName(app.fullName) || "there";
  const text = `Hi ${first},

Thank you for applying for the ${app.jobTitle} role at WEFIK, and for the time you put into your application.

After careful review, we've decided not to move forward with your application for this role. This was a difficult decision, and it isn't a judgement of your potential.

We'd be glad to see you apply again for future roles at https://www.wefik.in/careers.

Wishing you the very best,
The WEFIK team
${HR_EMAIL}`;
  try {
    const { error } = await getResend().emails.send({
      from: env("SUPPORT_FROM_EMAIL"),
      to: app.email,
      replyTo: HR_EMAIL,
      subject: `Your application for ${app.jobTitle} at WEFIK`,
      text,
    });
    return !error;
  } catch (err) {
    console.error("[careers:reject-email]", err?.message || err);
    return false;
  }
}

/** Tells somebody that a colleague gave us their details, and how to undo it. */
export async function tellReferred({ job, fields, by }) {
  if (!env("RESEND_API_KEY") || !env("SUPPORT_FROM_EMAIL")) return;
  try {
    const name = safeFirstName(fields.fullName);
    await getResend().emails.send({
      from: env("SUPPORT_FROM_EMAIL"),
      to: fields.email,
      replyTo: HR_EMAIL,
      subject: `${job.title} at WEFIK: you were recommended`,
      text: [
        `Hi${name ? ` ${name}` : ""},`,
        "",
        `${by} from WEFIK recommended you for the ${job.title} role and gave us your name and contact details.`,
        "Our hiring team will look at it and write to you if it could be a match.",
        "",
        "If you do not want this, reply to this email and we will delete your details.",
        "",
        "WEFIK",
        "https://www.wefik.in/careers",
      ].join("\n"),
    });
  } catch (err) {
    console.error("[careers] referral email:", err?.message || err);
  }
}
