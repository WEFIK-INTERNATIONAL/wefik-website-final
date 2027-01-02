import { NextResponse } from "next/server";
import { safeSecretEqual } from "@/lib/auth/secret-compare";
import { needingReminder, updateBooking } from "@/lib/booking/store";
import { scheduleReminder, remindersOn } from "@/lib/booking/reminder";

export const dynamic = "force-dynamic";

// Daily (vercel.json): queues 1-hour reminders for calls now inside QStash's
// 7-day delay window (calls booked further ahead could not be queued then).
function isAuthorized(req) {
  const secret = process.env.CRON_SECRET || "";
  const auth = req.headers.get("authorization") || "";
  if (secret)
    return auth.startsWith("Bearer ") && safeSecretEqual(auth.slice(7), secret);
  return (req.headers.get("user-agent") || "").startsWith("vercel-cron/");
}

export async function GET(req) {
  if (!isAuthorized(req))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!remindersOn())
    return NextResponse.json({ queued: 0, reason: "reminders off" });
  const now = Date.now();
  const due = await needingReminder(
    new Date(now + 2 * 3600e3).toISOString(),
    new Date(now + 7 * 24 * 3600e3).toISOString()
  );
  let queued = 0;
  for (const b of due) {
    const id = await scheduleReminder(b);
    if (id) {
      await updateBooking(b.id, { reminder_id: id });
      queued++;
    }
  }
  return NextResponse.json({ queued });
}
