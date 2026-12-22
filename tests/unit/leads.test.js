import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sendMock = vi.fn();
const insertMock = vi.fn();
vi.mock("@/lib/resend", () => ({
  getResend: () => ({ emails: { send: sendMock } }),
}));
vi.mock("@/lib/supabase-admin", () => ({
  getSupabaseAdmin: () => ({ from: () => ({ insert: insertMock }) }),
}));

import {
  escapeHtml,
  leadTelegramHtml,
  leadText,
  safeFirstName,
} from "@/lib/leads/format";
import { processLead } from "@/lib/leads/channels";
import { classifyClick } from "@/lib/analytics/track";

const LEAD = {
  name: "Asha <b>Roy</b>",
  email: "asha@example.com",
  phone: "+91 99999 00000",
  service: "Website Maintenance",
  website: "example.com",
  source: "/contact",
  message: "Service: Website Maintenance\n\nNeed help",
  details: "Need help with <script>",
};

const ENV_KEYS = [
  "RESEND_API_KEY",
  "SUPPORT_NOTIFICATION_EMAIL",
  "SUPPORT_FROM_EMAIL",
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "TELEGRAM_BOT_TOKEN",
  "TELEGRAM_CHAT_ID",
  "WHATSAPP_TOKEN",
  "WHATSAPP_PHONE_NUMBER_ID",
  "WHATSAPP_TO",
  "WHATSAPP_TEMPLATE",
  "CALLMEBOT_PHONE",
  "CALLMEBOT_APIKEY",
];

describe("lead formatting", () => {
  it("escapes HTML", () => {
    expect(escapeHtml(`<a href="x">&</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;"
    );
  });

  it("escapes every user value in the Telegram message", () => {
    const html = leadTelegramHtml(LEAD);
    expect(html).not.toContain("<script>");
    expect(html).toContain("Asha &lt;b&gt;Roy&lt;/b&gt;");
    expect(html).toContain("<b>Service:</b> Website Maintenance");
  });

  it("prefers the structured details over the composite message", () => {
    const text = leadText(LEAD);
    expect(text).toContain("Phone: +91 99999 00000");
    expect(text.endsWith("Need help with <script>")).toBe(true);
  });

  it("only accepts a plain first name for the auto-reply", () => {
    expect(safeFirstName("Asha Roy")).toBe("Asha");
    expect(safeFirstName("Zoë")).toBe("Zoë");
    expect(safeFirstName("http://spam.example")).toBe("");
    expect(safeFirstName("Buy<now>")).toBe("");
    expect(safeFirstName("")).toBe("");
  });
});

describe("processLead", () => {
  let fetchMock;
  beforeEach(() => {
    for (const k of ENV_KEYS) delete process.env[k];
    sendMock.mockReset().mockResolvedValue({ error: null });
    insertMock.mockReset().mockResolvedValue({ error: null });
    fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  const status = (r, ch) => r.results.find((x) => x.channel === ch).status;

  it("reports not configured when no channel is set up", async () => {
    const r = await processLead(LEAD);
    expect(r.configured).toBe(false);
    expect(r.captured).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("counts the lead as captured if Telegram works while email fails", async () => {
    process.env.RESEND_API_KEY = "re_test";
    process.env.SUPPORT_NOTIFICATION_EMAIL = "team@example.com";
    process.env.TELEGRAM_BOT_TOKEN = "123:abc";
    process.env.TELEGRAM_CHAT_ID = "111, 222";
    sendMock.mockResolvedValue({ error: { message: "domain not verified" } });

    const r = await processLead(LEAD);
    expect(r.captured).toBe(true);
    expect(status(r, "email")).toBe("failed");
    expect(status(r, "telegram")).toBe("sent");
    expect(status(r, "autoreply")).toBe("skipped");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.telegram.org/bot123:abc/sendMessage");
    expect(JSON.parse(init.body)).toMatchObject({
      chat_id: "111",
      parse_mode: "HTML",
    });
    // Telegram rejects the whole message if a button links to mailto:
    expect(init.body).not.toContain("mailto:");
  });

  it("reports failure when every configured channel fails", async () => {
    process.env.TELEGRAM_BOT_TOKEN = "123:abc";
    process.env.TELEGRAM_CHAT_ID = "111";
    process.env.CALLMEBOT_PHONE = "+919999900000";
    process.env.CALLMEBOT_APIKEY = "k";
    fetchMock.mockResolvedValue({ ok: false, status: 500 });

    const r = await processLead(LEAD);
    expect(r.configured).toBe(true);
    expect(r.captured).toBe(false);
  });

  it("saves to the database and sends a WhatsApp Cloud API template", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://x.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "srk";
    process.env.WHATSAPP_TOKEN = "wa";
    process.env.WHATSAPP_PHONE_NUMBER_ID = "555";
    process.env.WHATSAPP_TO = "919999900000";
    process.env.WHATSAPP_TEMPLATE = "new_lead";

    const r = await processLead(LEAD);
    expect(r.captured).toBe(true);
    expect(insertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "asha@example.com",
        service: "Website Maintenance",
        message: "Need help with <script>",
      })
    );
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://graph.facebook.com/v21.0/555/messages");
    expect(init.headers.Authorization).toBe("Bearer wa");
    const body = JSON.parse(init.body);
    expect(body.type).toBe("template");
    expect(body.template.components[0].parameters).toHaveLength(5);
  });

  it("sends the auto-reply without echoing the visitor's message", async () => {
    process.env.RESEND_API_KEY = "re_test";
    process.env.SUPPORT_NOTIFICATION_EMAIL = "team@example.com";
    process.env.SUPPORT_FROM_EMAIL = "WEFIK <hello@wefik.in>";

    const r = await processLead(LEAD);
    expect(status(r, "autoreply")).toBe("sent");
    const reply = sendMock.mock.calls.find((c) => c[0].to === LEAD.email)[0];
    expect(reply.text).toContain("Hi Asha,");
    expect(reply.text).not.toContain("Need help");
    expect(reply.html).not.toContain("<script>");
  });
});

describe("classifyClick", () => {
  const hosts = ["weclip.wefik.in", "app.genioussonu.me"];
  it.each([
    [{ href: "tel:+919609653522" }, "phone_click"],
    [{ href: "mailto:info@wefik.in" }, "email_click"],
    [{ href: "https://wa.me/919609653522" }, "whatsapp_click"],
    [{ calLink: "wefik/30min" }, "book_call_click"],
    [{ href: "https://cal.com/wefik/30min" }, "book_call_click"],
    [{ href: "https://weclip.wefik.in/" }, "product_click"],
  ])("%o → %s", (input, event) => {
    expect(classifyClick(input, hosts).event).toBe(event);
  });
  it("ignores ordinary links", () => {
    expect(classifyClick({ href: "/works" }, hosts)).toBeNull();
    expect(classifyClick({ href: "https://www.wefik.in/" }, hosts)).toBeNull();
  });
});

describe("trackEvent", async () => {
  const { trackEvent } = await import("@/lib/analytics/track");
  it("sends to GA4 via gtag and to the GTM dataLayer", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag, dataLayer: [] });
    trackEvent("generate_lead", { form_source: "/contact" });
    expect(gtag).toHaveBeenCalledWith("event", "generate_lead", {
      form_source: "/contact",
    });
    expect(window.dataLayer).toEqual([
      { event: "generate_lead", form_source: "/contact" },
    ]);
    vi.unstubAllGlobals();
  });
});
