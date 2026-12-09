import "server-only";
import crypto from "crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { checkRateLimit } from "@/lib/ai/ratelimit";

export const dynamic = "force-dynamic";

const HEADERS = {
  "X-Robots-Tag": "noindex, nofollow",
  "Cache-Control": "no-store",
};

function safeSecretEqual(provided, expected) {
  const a = crypto.createHash("sha256").update(provided).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export async function GET(req) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rl = await checkRateLimit("health", ip);
  if (!rl.success) {
    return NextResponse.json({ ok: false }, { status: 429, headers: HEADERS });
  }

  const provided = req.headers.get("x-health-secret") || "";
  if (!provided) {
    return NextResponse.json({ ok: false }, { status: 401, headers: HEADERS });
  }

  const expected = process.env.HEALTH_CHECK_SECRET || "";
  if (!expected) {
    return NextResponse.json({ ok: false }, { status: 503, headers: HEADERS });
  }

  if (!safeSecretEqual(provided, expected)) {
    return NextResponse.json({ ok: false }, { status: 401, headers: HEADERS });
  }

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ ok: false }, { status: 503, headers: HEADERS });
  }

  try {
    const client = createClient(supabaseUrl, supabaseKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { error } = await client.from("roles").select("id").limit(1);
    if (error) {
      return NextResponse.json(
        { ok: false },
        { status: 503, headers: HEADERS }
      );
    }
    return NextResponse.json({ ok: true }, { status: 200, headers: HEADERS });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503, headers: HEADERS });
  }
}
