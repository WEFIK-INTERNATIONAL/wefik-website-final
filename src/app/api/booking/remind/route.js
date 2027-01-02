import { verifyReminder, isStale } from "@/lib/booking/reminder";
import { findById } from "@/lib/booking/store";
import { notifyBooking } from "@/lib/booking/notify";

export const dynamic = "force-dynamic";

// Delivered by QStash about an hour before a call.
export async function POST(req) {
  const body = await req.text();
  if (!(await verifyReminder(req.headers.get("upstash-signature"), body))) {
    return new Response("Unauthorized", { status: 401 });
  }
  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  const b = await findById(payload.id);
  if (isStale(b, payload)) return new Response("skipped");
  await notifyBooking(b, "reminder");
  return new Response("sent");
}
