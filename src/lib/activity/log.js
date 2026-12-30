import "server-only";
import { headers } from "next/headers";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

// Writes one entry to public.activity_log: what happened, when (set by the
// database), who did it, and why. Never throws, so logging can't break the
// action itself; failures are reported to the server log.

const clip = (v, n) => (v == null ? null : String(v).slice(0, n));

async function requestMeta(request) {
  try {
    const h = request?.headers ?? (await headers());
    return {
      ip_address: clip(h.get("x-forwarded-for")?.split(",")[0]?.trim(), 64),
      user_agent: clip(h.get("user-agent"), 300),
      request_id: clip(h.get("x-vercel-id") ?? h.get("x-request-id"), 120),
    };
  } catch {
    return {};
  }
}

/**
 * @param {object} e
 * @param {{id,email,full_name,role}|null} e.actor  who did it (null: unknown)
 * @param {string} e.action    machine code, e.g. "people.role_change"
 * @param {string} e.category  auth | people | permissions | apps | careers | prospects | leads | activity | navigation
 * @param {string} e.summary   plain-language sentence: what happened
 * @param {{type?,id?,label?}} [e.target]
 * @param {string} [e.reason]  why; typed by the person when reasonSource is "user"
 * @param {"user"|"system"} [e.reasonSource]
 * @param {"success"|"denied"|"failed"} [e.outcome]
 * @param {object} [e.details] before/after values and other facts
 * @param {Request} [e.request]
 */
export async function logActivity(e) {
  try {
    const row = {
      actor_id: e.actor?.id ?? null,
      actor_email: clip(e.actor?.email, 254),
      actor_name: clip(e.actor?.full_name || e.actor?.email, 120),
      actor_role: clip(e.actor?.role, 40),
      action: clip(e.action, 80),
      category: clip(e.category, 40),
      summary: clip(e.summary, 500),
      target_type: clip(e.target?.type, 40),
      target_id: clip(e.target?.id, 200),
      target_label: clip(e.target?.label, 200),
      reason: clip(e.reason, 1000) || null,
      reason_source: e.reasonSource === "user" && e.reason ? "user" : "system",
      outcome: e.outcome ?? "success",
      details: e.details ?? {},
      ...(await requestMeta(e.request)),
    };
    const { error } = await getSupabaseAdmin().from("activity_log").insert(row);
    if (error) throw new Error(error.message);
    return true;
  } catch (err) {
    console.error("[activity]", e?.action, err?.message || err);
    return false;
  }
}

/** Records that someone opened a sensitive area of the portal. */
export function logView(profile, area, path, details) {
  return logActivity({
    actor: profile,
    action: "navigation.view",
    category: "navigation",
    summary: `Opened ${area}`,
    target: { type: "page", id: path, label: area },
    reason: "Page opened",
    ...(details && { details }),
  });
}

/** A reason typed by a person: trimmed, 3 to 1000 characters, or null. */
export function cleanReason(v) {
  const s = typeof v === "string" ? v.trim() : "";
  return s.length >= 3 ? s.slice(0, 1000) : null;
}
