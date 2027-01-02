import "server-only";
import { checkSupportRateLimit } from "@/lib/ai/ratelimit";

const STATUS = {
  not_configured: 503,
  invalid: 400,
  slot_taken: 409,
  not_found: 404,
  failed: 502,
};

export const json = (data, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

export const fail = (e) => {
  if (e?.code && STATUS[e.code])
    return json(
      { error: e.code, field: e.code === "invalid" ? e.message : undefined },
      STATUS[e.code]
    );
  console.error("[booking]", e?.message || e);
  return json({ error: "failed" }, 500);
};

export function sameSite(req) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const { hostname } = new URL(origin);
    return (
      ["localhost", "127.0.0.1", "wefik.in"].includes(hostname) ||
      hostname.endsWith(".wefik.in")
    );
  } catch {
    return false;
  }
}

export async function limited(req, scope) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const r = await checkSupportRateLimit(`booking:${scope}:${ip}`);
  return !r.success;
}

export async function readJson(req, max = 8192) {
  const text = await req.text();
  if (Buffer.byteLength(text) > max) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
