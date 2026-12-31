import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/ai/ratelimit";
import { clientIp } from "@/lib/auth/portal-security";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { askLms } from "@/lib/learning/certificates";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const json = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

// POST { word }: gives the LMS the key to its own encrypted course library.
// `word` is a random word the LMS has just made. Only the LMS can confirm it,
// so nobody else can use this address to get the key.
export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  if (typeof body?.word !== "string" || !/^[0-9a-f]{64}$/.test(body.word))
    return json({ error: "Bad request." }, 400);
  if (!(await checkRateLimit("lms-library", clientIp(request))).success)
    return json({ error: "Too many requests." }, 429);
  try {
    const answer = await askLms(`library/confirm/${body.word}`);
    if (answer?.confirmed !== true) return json({ error: "Forbidden." }, 403);
    const { data, error } = await getSupabaseAdmin()
      .from("app_secrets")
      .select("value")
      .eq("name", "course_library")
      .maybeSingle();
    if (error || !data) throw new Error(error?.message ?? "No key saved");
    return json({ key: data.value });
  } catch (err) {
    console.error("[learning:library-key]", err?.message || err);
    return json({ error: "Unavailable right now." }, 502);
  }
}
