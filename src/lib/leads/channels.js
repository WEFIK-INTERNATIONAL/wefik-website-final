import "server-only";
import { getResend } from "@/lib/resend";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  escapeHtml,
  leadTelegramHtml,
  leadText,
  safeFirstName,
} from "./format";

// Each channel returns { channel, status: "sent" | "skipped" | "failed" }.
// A channel is "skipped" when its environment variables aren't set, so the
// site keeps working with any combination of channels switched on.
// No channel ever throws: one failure must not stop the others.

const TIMEOUT_MS = 6000;
const env = (k) => process.env[k]?.trim() || "";

async function run(channel, configured, fn) {
  if (!configured) return { channel, status: "skipped" };
  try {
    await fn();
    return { channel, status: "sent" };
  } catch (err) {
    console.error(`[lead:${channel}]`, err?.message || err);
    return { channel, status: "failed" };
  }
}

async function postJson(url, body, headers = {}) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res;
}

// 1. Email to the WEFIK team (Resend).
export const teamEmail = (lead) =>
  run(
    "email",
    env("RESEND_API_KEY") && (lead.to || env("SUPPORT_NOTIFICATION_EMAIL")),
    async () => {
      const { error } = await getResend().emails.send({
        from:
          env("SUPPORT_FROM_EMAIL") || "WEFIK Leads <onboarding@resend.dev>",
        to: lead.to || env("SUPPORT_NOTIFICATION_EMAIL"),
        replyTo: lead.email,
        subject:
          lead.subject ||
          `New lead: ${lead.name}${lead.service ? ` · ${lead.service}` : ""}`,
        text: leadText(lead),
      });
      if (error) throw new Error(error.message || "Resend rejected the email");
    }
  );

// 2. Save to Supabase table `leads` (see supabase/migrations).
export const saveLead = (lead) =>
  run(
    "database",
    (env("NEXT_PUBLIC_SUPABASE_URL") || env("SUPABASE_URL")) &&
      env("SUPABASE_SERVICE_ROLE_KEY"),
    async () => {
      const { error } = await getSupabaseAdmin()
        .from("leads")
        .insert({
          name: lead.name,
          email: lead.email,
          phone: lead.phone || null,
          service: lead.service || null,
          website: lead.website || null,
          source: lead.source || null,
          message: lead.details || lead.message,
          user_agent: lead.userAgent?.slice(0, 300) || null,
        });
      if (error) throw new Error(error.message);
    }
  );

// 3. Telegram bot alert. Supports several chats: comma-separated chat IDs.
export const telegramAlert = (lead) =>
  run(
    "telegram",
    env("TELEGRAM_BOT_TOKEN") && env("TELEGRAM_CHAT_ID"),
    async () => {
      const chats = env("TELEGRAM_CHAT_ID")
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);
      const text = leadTelegramHtml(lead);
      await Promise.all(
        chats.map((chat_id) =>
          postJson(
            `https://api.telegram.org/bot${env("TELEGRAM_BOT_TOKEN")}/sendMessage`,
            {
              chat_id,
              text,
              parse_mode: "HTML",
              // No "reply by email" button: Telegram refuses mailto: button
              // links, which made it reject the whole alert. The address in
              // the text is tappable anyway.
              disable_web_page_preview: true,
            }
          )
        )
      );
    }
  );

// 4. WhatsApp alert. Two providers; whichever is configured is used:
//  a) Meta WhatsApp Cloud API (official): WHATSAPP_TOKEN,
//     WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_TO. Messages sent outside a 24-hour
//     chat window need an approved template: set WHATSAPP_TEMPLATE (name)
//     with 5 body variables: name, email, phone, service, source.
//  b) CallMeBot (free, personal alerts): CALLMEBOT_PHONE, CALLMEBOT_APIKEY.
export const whatsappAlert = (lead) => {
  const cloud =
    env("WHATSAPP_TOKEN") &&
    env("WHATSAPP_PHONE_NUMBER_ID") &&
    env("WHATSAPP_TO");
  const callmebot = env("CALLMEBOT_PHONE") && env("CALLMEBOT_APIKEY");

  return run("whatsapp", cloud || callmebot, async () => {
    if (cloud) {
      const url = `https://graph.facebook.com/v21.0/${env("WHATSAPP_PHONE_NUMBER_ID")}/messages`;
      const auth = { Authorization: `Bearer ${env("WHATSAPP_TOKEN")}` };
      const to = env("WHATSAPP_TO")
        .split(",")
        .map((n) => n.trim())
        .filter(Boolean);
      const param = (v) => ({ type: "text", text: (v || "-").slice(0, 200) });
      await Promise.all(
        to.map((number) =>
          postJson(
            url,
            env("WHATSAPP_TEMPLATE")
              ? {
                  messaging_product: "whatsapp",
                  to: number,
                  type: "template",
                  template: {
                    name: env("WHATSAPP_TEMPLATE"),
                    language: { code: env("WHATSAPP_TEMPLATE_LANG") || "en" },
                    components: [
                      {
                        type: "body",
                        parameters: [
                          param(lead.name),
                          param(lead.email),
                          param(lead.phone),
                          param(lead.service),
                          param(lead.source),
                        ],
                      },
                    ],
                  },
                }
              : {
                  messaging_product: "whatsapp",
                  to: number,
                  type: "text",
                  text: { body: leadText(lead).slice(0, 4000) },
                },
            auth
          )
        )
      );
      return;
    }
    const qs = new URLSearchParams({
      phone: env("CALLMEBOT_PHONE"),
      text: leadText(lead).slice(0, 1500),
      apikey: env("CALLMEBOT_APIKEY"),
    });
    const res = await fetch(`https://api.callmebot.com/whatsapp.php?${qs}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  });
};

// 5. "We got your message" email to the person who enquired. Only when a
// verified sender is set (Resend's test sender can't email other people).
// The body is fixed text plus a sanitised first name, so the form can't be
// used to send arbitrary content to third parties.
export const autoReply = (lead) =>
  run(
    "autoreply",
    env("RESEND_API_KEY") && env("SUPPORT_FROM_EMAIL"),
    async () => {
      const first = safeFirstName(lead.name);
      const hi = first ? `Hi ${first},` : "Hi there,";
      const site = "https://www.wefik.in";
      const text = [
        hi,
        "",
        "Thanks for getting in touch with WEFIK. We've received your enquiry and a member of our team will reply within 24 hours.",
        "",
        "In the meantime, you can see our recent work at https://www.wefik.in/works or book a call at https://cal.com/wefik/30min.",
        "",
        "— Team WEFIK",
        "info@wefik.in · +91 9609653522",
        site,
      ].join("\n");
      const html = `<!doctype html><html><body style="margin:0;background:#eef1e4;font-family:Arial,Helvetica,sans-serif;color:#1a2410">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border-radius:20px;padding:36px">
<tr><td>
<p style="margin:0 0 20px;font-size:22px;font-weight:800;letter-spacing:1px">WEFIK</p>
<p style="margin:0 0 16px;font-size:16px">${escapeHtml(hi)}</p>
<p style="margin:0 0 16px;font-size:16px;line-height:1.6">Thanks for getting in touch with WEFIK. We've received your enquiry and a member of our team will reply <b>within 24 hours</b>.</p>
<p style="margin:0 0 28px;font-size:16px;line-height:1.6">In the meantime, take a look at our recent work or book a call that suits you.</p>
<a href="${site}/works" style="display:inline-block;background:#4a6b14;color:#ffffff;text-decoration:none;font-weight:700;padding:14px 26px;border-radius:999px;margin:0 8px 8px 0">See our work</a>
<a href="https://cal.com/wefik/30min" style="display:inline-block;border:1px solid #4a6b14;color:#4a6b14;text-decoration:none;font-weight:700;padding:13px 25px;border-radius:999px">Book a call</a>
<p style="margin:32px 0 0;font-size:14px;color:#5b6650;line-height:1.6">— Team WEFIK<br>info@wefik.in · +91 9609653522<br><a href="${site}" style="color:#4a6b14">wefik.in</a></p>
</td></tr></table></td></tr></table></body></html>`;
      const { error } = await getResend().emails.send({
        from: env("SUPPORT_FROM_EMAIL"),
        to: lead.email,
        replyTo: env("SUPPORT_NOTIFICATION_EMAIL") || undefined,
        subject: "We've received your enquiry — WEFIK",
        text,
        html,
      });
      if (error) throw new Error(error.message || "Resend rejected the email");
    }
  );

// Runs every channel in parallel. The lead counts as captured if it reached
// the team by at least one route (email, database, Telegram or WhatsApp).
export async function processLead(lead) {
  const results = await Promise.all([
    teamEmail(lead),
    saveLead(lead),
    telegramAlert(lead),
    whatsappAlert(lead),
    autoReply(lead),
  ]);
  const capture = results.filter((r) => r.channel !== "autoreply");
  return {
    results,
    configured: capture.some((r) => r.status !== "skipped"),
    captured: capture.some((r) => r.status === "sent"),
  };
}
