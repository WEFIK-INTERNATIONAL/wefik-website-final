import "server-only";
import { getResend } from "@/lib/resend";
import { SEO } from "@/lib/seo";
import { BOOKING } from "./config";
import { siteUrl } from "./admin";

// Every message about a booking: the guest's email (with a calendar file and
// reschedule / cancel links), the team's email and a Telegram alert. Each
// channel is skipped when its keys are not set and never throws.
const env = (k) => process.env[k]?.trim() || "";
const esc = (s = "") =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]
  );

export const TYPE_LABEL = {
  meet: "Google Meet",
  zoom: "Zoom",
  phone: "Phone call",
  whatsapp: "WhatsApp call",
  telegram: "Telegram call",
};

export const WHATSAPP_CHAT = `https://wa.me/${SEO.contact.phone.replace(/\D/g, "")}`;
export const TELEGRAM_CHAT =
  env("BOOKING_TELEGRAM_URL") ||
  `https://t.me/${SEO.contact.phone.replace(/\s/g, "")}`;

// The token rides in the #fragment: browsers never send it to servers,
// logs or analytics.
export const manageUrl = (b) =>
  `${siteUrl()}/book/manage#token=${encodeURIComponent(b.token)}`;

/** How the call happens, in one line. */
export function meetingLine(b) {
  const phone = b.guest_phone || "your number";
  switch (b.type) {
    case "meet":
      return b.meeting_url
        ? `Google Meet: ${b.meeting_url}`
        : "Google Meet (the link is in your calendar invite)";
    case "zoom":
      return b.meeting_url
        ? `Zoom: ${b.meeting_url}`
        : "Zoom (the link will follow by email)";
    case "phone":
      return `We will call you on ${phone}.`;
    case "whatsapp":
      return `We will call you on WhatsApp at ${phone}.`;
    case "telegram":
      return `We will call you on Telegram at ${phone}.`;
    default:
      return "";
  }
}

const when = (iso, tz) =>
  new Date(iso).toLocaleString("en-GB", {
    timeZone: tz || BOOKING.timeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  });

const icsDate = (iso) =>
  new Date(iso)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
const icsText = (s = "") =>
  String(s)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");

/** An .ics calendar file: REQUEST to add or update, CANCEL to remove. */
export function icsFor(b, method = "REQUEST") {
  const organizer = env("BOOKING_GOOGLE_ACCOUNT") || "info.wefik@gmail.com";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//WEFIK//Booking//EN",
    `METHOD:${method}`,
    "BEGIN:VEVENT",
    `UID:${b.id}@wefik.in`,
    `DTSTAMP:${icsDate(new Date().toISOString())}`,
    `DTSTART:${icsDate(b.start_at)}`,
    `DTEND:${icsDate(b.end_at)}`,
    `SUMMARY:${icsText(`WEFIK call (${TYPE_LABEL[b.type]})`)}`,
    `DESCRIPTION:${icsText(`${meetingLine(b)}\nReschedule or cancel: ${manageUrl(b)}`)}`,
    b.meeting_url
      ? `LOCATION:${icsText(b.meeting_url)}`
      : `LOCATION:${icsText(TYPE_LABEL[b.type])}`,
    `ORGANIZER;CN=WEFIK:mailto:${organizer}`,
    `ATTENDEE;CN=${icsText(b.guest_name)};RSVP=TRUE:mailto:${b.guest_email}`,
    `STATUS:${b.status === "cancelled" || method === "CANCEL" ? "CANCELLED" : "CONFIRMED"}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

const SUBJECT = {
  confirmed: "Your call with WEFIK is confirmed",
  rescheduled: "Your call with WEFIK has moved",
  cancelled: "Your call with WEFIK is cancelled",
  reminder: "Your call with WEFIK starts in 1 hour",
};
const LEAD = {
  confirmed: "Thanks for booking a call. Here are the details.",
  rescheduled: "Your call has a new time. Here are the updated details.",
  cancelled: "Your call has been cancelled. We hope to talk another time.",
  reminder: "A quick reminder: your call with WEFIK starts in about an hour.",
};

function guestHtml(b, kind) {
  const live = kind !== "cancelled";
  const btn = (href, label, solid) =>
    `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:600;${solid ? "background:#a3e635;color:#0f1a05" : "border:1px solid #4a6b14;color:#4a6b14"}">${esc(label)}</a>`;
  return `<div style="font:16px/1.55 -apple-system,Segoe UI,Roboto,sans-serif;color:#1c1c1c;max-width:560px">
<p style="font-size:20px;font-weight:600;margin:0 0 12px">Hi ${esc(b.guest_name.split(" ")[0])},</p>
<p>${esc(LEAD[kind])}</p>
<table style="border-collapse:collapse;margin:16px 0">
<tr><td style="padding:6px 16px 6px 0;color:#6b6b6b">When</td><td style="padding:6px 0"><b>${esc(when(b.start_at, b.guest_tz))}</b><br><span style="color:#6b6b6b">${esc(when(b.start_at, BOOKING.timeZone))}</span></td></tr>
<tr><td style="padding:6px 16px 6px 0;color:#6b6b6b">How</td><td style="padding:6px 0">${esc(TYPE_LABEL[b.type])}<br>${esc(meetingLine(b))}</td></tr>
<tr><td style="padding:6px 16px 6px 0;color:#6b6b6b">Length</td><td style="padding:6px 0">${BOOKING.duration} minutes</td></tr>
</table>
${live && b.meeting_url ? btn(b.meeting_url, "Join the call", true) : ""}
${live ? btn(manageUrl(b), "Reschedule or cancel", false) : btn(`${siteUrl()}/book`, "Book a new time", true)}
<p style="color:#6b6b6b;font-size:14px;margin-top:20px">Prefer to chat first? <a href="${WHATSAPP_CHAT}" style="color:#4a6b14">WhatsApp</a> · <a href="${esc(TELEGRAM_CHAT)}" style="color:#4a6b14">Telegram</a> · <a href="mailto:${SEO.contact.email}" style="color:#4a6b14">${SEO.contact.email}</a></p>
<p style="color:#6b6b6b;font-size:14px">WEFIK · ${esc(SEO.domain.replace("https://", ""))}</p></div>`;
}

function teamText(b, kind) {
  return [
    `${kind.toUpperCase()}: ${TYPE_LABEL[b.type]} call`,
    `When: ${when(b.start_at, BOOKING.timeZone)}`,
    `Guest: ${b.guest_name} <${b.guest_email}>${b.guest_phone ? ` · ${b.guest_phone}` : ""}`,
    b.guest_tz ? `Guest time zone: ${b.guest_tz}` : "",
    b.meeting_url ? `Link: ${b.meeting_url}` : "",
    b.note ? `Note: ${b.note}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

async function channel(configured, fn) {
  if (!configured) return "skipped";
  try {
    await fn();
    return "sent";
  } catch (e) {
    console.error("[booking:notify]", e?.message || e);
    return "failed";
  }
}

/** kind: confirmed | rescheduled | cancelled | reminder */
export async function notifyBooking(b, kind) {
  const from = env("SUPPORT_FROM_EMAIL") || "WEFIK <onboarding@resend.dev>";
  const team = env("SUPPORT_NOTIFICATION_EMAIL");
  const canMail = Boolean(env("RESEND_API_KEY"));

  const guest = await channel(canMail, async () => {
    const { error } = await getResend().emails.send({
      from,
      to: b.guest_email,
      replyTo: team || SEO.contact.email,
      subject: SUBJECT[kind],
      html: guestHtml(b, kind),
    });
    if (error) throw new Error(error.message);
  });

  const teamMail =
    kind === "reminder"
      ? "skipped"
      : await channel(canMail && team, async () => {
          const text = teamText(b, kind);
          const { error } = await getResend().emails.send({
            from,
            to: team,
            replyTo: b.guest_email,
            subject: `Booking ${kind}: ${b.guest_name} · ${when(b.start_at, BOOKING.timeZone)}`,
            text,
            html: `<pre style="font:14px/1.5 ui-monospace,monospace;white-space:pre-wrap">${esc(text)}</pre>`,
          });
          if (error) throw new Error(error.message);
        });

  const telegram =
    kind === "reminder"
      ? "skipped"
      : await channel(
          env("TELEGRAM_BOT_TOKEN") && env("TELEGRAM_CHAT_ID"),
          async () => {
            for (const chat of env("TELEGRAM_CHAT_ID")
              .split(",")
              .map((c) => c.trim())
              .filter(Boolean)) {
              const res = await fetch(
                `https://api.telegram.org/bot${env("TELEGRAM_BOT_TOKEN")}/sendMessage`,
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    chat_id: chat,
                    text: `📅 ${teamText(b, kind)}`,
                    disable_web_page_preview: true,
                  }),
                  signal: AbortSignal.timeout(6000),
                }
              );
              if (!res.ok) throw new Error(`Telegram HTTP ${res.status}`);
            }
          }
        );

  return { guest, team: teamMail, telegram };
}

/** A plain alert to the team (email + Telegram), e.g. a lost connection. */
export async function alertTeam(text) {
  const team = env("SUPPORT_NOTIFICATION_EMAIL");
  await channel(env("RESEND_API_KEY") && team, async () => {
    const { error } = await getResend().emails.send({
      from: env("SUPPORT_FROM_EMAIL") || "WEFIK <onboarding@resend.dev>",
      to: team,
      subject: "WEFIK booking needs attention",
      text,
    });
    if (error) throw new Error(error.message);
  });
  await channel(
    env("TELEGRAM_BOT_TOKEN") && env("TELEGRAM_CHAT_ID"),
    async () => {
      for (const chat of env("TELEGRAM_CHAT_ID")
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean)) {
        await fetch(
          `https://api.telegram.org/bot${env("TELEGRAM_BOT_TOKEN")}/sendMessage`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: chat, text: `⚠️ ${text}` }),
            signal: AbortSignal.timeout(6000),
          }
        );
      }
    }
  );
}
