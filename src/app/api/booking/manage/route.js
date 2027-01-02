import {
  reschedule,
  cancel,
  publicView,
  findByToken,
} from "@/lib/booking/service";
import { json, fail, sameSite, limited, readJson } from "@/lib/booking/http";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const b = await findByToken(new URL(req.url).searchParams.get("token") || "");
  return b
    ? json({ booking: publicView(b) })
    : json({ error: "not_found" }, 404);
}

export async function POST(req) {
  if (!sameSite(req)) return json({ error: "forbidden" }, 403);
  if (await limited(req, "manage")) return json({ error: "rate_limited" }, 429);
  const body = await readJson(req);
  if (!body?.token) return json({ error: "invalid" }, 400);
  try {
    const b =
      body.action === "cancel"
        ? await cancel(body.token)
        : await reschedule(body.token, String(body.start || ""));
    return json({ ok: true, booking: publicView(b) });
  } catch (e) {
    return fail(e);
  }
}
