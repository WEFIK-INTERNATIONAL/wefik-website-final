import { book, publicView } from "@/lib/booking/service";
import { json, fail, sameSite, limited, readJson } from "@/lib/booking/http";

export const dynamic = "force-dynamic";

export async function POST(req) {
  if (!sameSite(req)) return json({ error: "forbidden" }, 403);
  if (await limited(req, "book")) return json({ error: "rate_limited" }, 429);
  const body = await readJson(req);
  if (!body || body.website) return json({ error: "invalid" }, 400); // honeypot
  try {
    const b = await book(body);
    return json({ ok: true, booking: publicView(b), token: b.token });
  } catch (e) {
    return fail(e);
  }
}
