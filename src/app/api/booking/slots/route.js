import { availability } from "@/lib/booking/service";
import { json, fail } from "@/lib/booking/http";

export const dynamic = "force-dynamic";

// Free times for the booking window (visitor time zone is applied in the browser).
export async function GET(req) {
  const days = Math.min(
    Math.max(Number(new URL(req.url).searchParams.get("days")) || 30, 1),
    30
  );
  try {
    return json(await availability({ days }));
  } catch (e) {
    return fail(e);
  }
}
