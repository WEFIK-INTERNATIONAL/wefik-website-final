import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/ai/ratelimit";
import { clientIp } from "@/lib/auth/portal-security";
import { CERTIFICATE_CODE, syncCertificate } from "@/lib/learning/certificates";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const json = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

// POST { code }: the LMS asks for the WEFIK number of a certificate. The code
// is secret and the LMS confirms it, so the caller needs no password.
export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  if (typeof body?.code !== "string" || !CERTIFICATE_CODE.test(body.code))
    return json({ error: "Not a certificate code." }, 400);
  if (!(await checkRateLimit("lms-certificate", clientIp(request))).success)
    return json({ error: "Too many requests." }, 429);
  try {
    const result = await syncCertificate(body.code, request);
    return result ? json(result) : json({ error: "Unknown certificate." }, 404);
  } catch (err) {
    console.error("[learning:certificate]", err?.message || err);
    return json({ error: "Couldn't reach the register. Try again." }, 502);
  }
}
