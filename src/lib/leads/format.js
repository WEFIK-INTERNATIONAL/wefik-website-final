// Pure helpers for turning a lead into alert / email text. No secrets here.

const CLIP = (s, n) => (s && s.length > n ? `${s.slice(0, n - 1)}…` : s || "");

export const escapeHtml = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// The person's first name, safe to put in an email we send to them. Anyone
// can type any address into the form, so the auto-reply must not carry
// links or other text a spammer could use: letters, spaces, . ' - only.
export function safeFirstName(name = "") {
  const first = String(name).trim().split(/\s+/)[0] || "";
  return /^[\p{L}][\p{L}.'-]{0,29}$/u.test(first) ? first : "";
}

// Plain-text summary used by WhatsApp alerts and the team email.
export function leadText(lead) {
  return [
    lead.title || `🔔 New WEFIK lead`,
    `Name: ${CLIP(lead.name, 100)}`,
    `Email: ${lead.email}`,
    lead.phone && `Phone: ${CLIP(lead.phone, 40)}`,
    lead.service &&
      `${lead.serviceLabel || "Service"}: ${CLIP(lead.service, 80)}`,
    lead.website && `Website: ${CLIP(lead.website, 200)}`,
    `Source: ${CLIP(lead.source || "website", 120)}`,
    "",
    CLIP(lead.details || lead.message, 1500),
  ]
    .filter((l) => l !== null && l !== undefined && l !== false)
    .join("\n");
}

// Telegram HTML message; every user-supplied value is escaped.
export function leadTelegramHtml(lead) {
  const row = (label, value) =>
    value ? `<b>${label}:</b> ${escapeHtml(value)}` : null;
  return [
    `<b>${escapeHtml(lead.title || "🔔 New WEFIK lead")}</b>`,
    row("Name", CLIP(lead.name, 100)),
    row("Email", lead.email),
    row("Phone", CLIP(lead.phone, 40)),
    row(lead.serviceLabel || "Service", CLIP(lead.service, 80)),
    row("Website", CLIP(lead.website, 200)),
    row("Source", CLIP(lead.source || "website", 120)),
    "",
    escapeHtml(CLIP(lead.details || lead.message, 1500)),
  ]
    .filter((l) => l !== null)
    .join("\n");
}
