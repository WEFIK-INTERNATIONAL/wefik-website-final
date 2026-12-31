import "server-only";
import { getResend } from "@/lib/resend";
import { PORTAL_URL } from "@/lib/portal/url";

// Portal emails go out as the main WEFIK address through Resend. wefik.in
// must be a verified domain there.
const FROM = "WEFIK <info@wefik.in>";
const SITE = PORTAL_URL || "https://portal.wefik.in";

const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]
  );

/**
 * The link in the email. The code sits after the #, so it never reaches
 * server logs, and opening the link doesn't use it up: only saving a new
 * password does. Mail scanners that open links therefore can't spoil it.
 */
export function resetLink(email, token) {
  return `${SITE}/login/reset#${new URLSearchParams({ email, token })}`;
}

/** Emails the link. Throws when Resend refuses, so the caller can log it. */
export async function sendResetEmail({ to, name, link }) {
  const first = String(name || "").split(" ")[0];
  const hi = first ? `Hi ${first},` : "Hi,";
  const what =
    "Someone asked to reset the password for your WEFIK Workspace account. Use this link to choose a new one:";
  const note =
    "The link works once and expires within an hour. If you didn't ask for this, ignore this email: your password hasn't changed.";
  const { error } = await getResend().emails.send({
    from: FROM,
    to,
    subject: "Reset your WEFIK Workspace password",
    text: [hi, what, link, note, "WEFIK"].join("\n\n"),
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1c1c1c;max-width:520px">
<p>${esc(hi)}</p><p>${what}</p>
<p><a href="${esc(link)}" style="display:inline-block;background:#3f5c10;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Choose a new password</a></p>
<p style="color:#5a5f5b;font-size:13px">${note}</p><p>WEFIK</p></div>`,
  });
  if (error) throw new Error(error.message);
}
