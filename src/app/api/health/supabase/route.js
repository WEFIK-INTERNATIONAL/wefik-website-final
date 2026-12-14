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

// Who may trigger the ping:
// - the GitHub Actions keep-alive, sending x-health-secret = HEALTH_CHECK_SECRET
// - Vercel Cron (vercel.json). Vercel sends "Authorization: Bearer <CRON_SECRET>"
//   when CRON_SECRET is set in the project; without it, the request is
//   recognised by Vercel's cron user agent. The response is only {ok}, and the
//   route is rate limited, so the worst a spoofed call can do is one tiny read.
function isAuthorized(req) {
  const healthSecret = process.env.HEALTH_CHECK_SECRET || "";
  const provided = req.headers.get("x-health-secret") || "";
  if (healthSecret && provided && safeSecretEqual(provided, healthSecret)) {
    return true;
  }

  const cronSecret = process.env.CRON_SECRET || "";
  const auth = req.headers.get("authorization") || "";
  if (cronSecret) {
    return (
      auth.startsWith("Bearer ") && safeSecretEqual(auth.slice(7), cronSecret)
    );
  }
  return (req.headers.get("user-agent") || "").startsWith("vercel-cron/");
}

// A real query keeps the free-tier project from being paused for inactivity.
// Tries a small table the portal uses, then the leads table, so the ping does
// not depend on any one table existing. With the anon key, row-level security
// may return zero rows: that is still a successful round trip to Postgres.
const PING_TABLES = ["roles", "leads"];

async function pingSupabase(client) {
  for (const table of PING_TABLES) {
    const { error } = await client
      .from(table)
      .select("*", { count: "exact", head: true })
      .limit(1);
    if (!error) return { ok: true, table };
  }
  return { ok: false };
}

export async function GET(req) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rl = await checkRateLimit("health", ip);
  if (!rl.success) {
    return NextResponse.json({ ok: false }, { status: 429, headers: HEADERS });
  }

  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false }, { status: 401, headers: HEADERS });
  }

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error("[health] Supabase URL or key is not set");
    return NextResponse.json({ ok: false }, { status: 503, headers: HEADERS });
  }

  try {
    const client = createClient(supabaseUrl, supabaseKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const result = await pingSupabase(client);
    if (!result.ok) {
      console.error("[health] Supabase query failed for every ping table");
      return NextResponse.json(
        { ok: false },
        { status: 503, headers: HEADERS }
      );
    }
    return NextResponse.json({ ok: true }, { status: 200, headers: HEADERS });
  } catch (err) {
    console.error("[health] Supabase unreachable:", err?.message);
    return NextResponse.json({ ok: false }, { status: 503, headers: HEADERS });
  }
}
