import { randomBytes } from "node:crypto";
import { googleAuthUrl } from "@/lib/booking/google";
import { googleRedirectUri, isAdminKey } from "@/lib/booking/admin";

// Owner-only: /api/booking/google/connect?key=<BOOKING_ADMIN_KEY> sends the
// owner to Google to allow the booking system to use info.wefik@gmail.com.
export const dynamic = "force-dynamic";

export function GET(request) {
  const key = new URL(request.url).searchParams.get("key");
  if (!isAdminKey(key)) return new Response("Not found", { status: 404 });
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return new Response(
      "Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Vercel first.",
      { status: 503 }
    );
  }
  const state = randomBytes(24).toString("base64url");
  return new Response(null, {
    status: 302,
    headers: {
      Location: googleAuthUrl(googleRedirectUri(), state),
      "Set-Cookie": `wefik_gstate=${state}; Path=/api/booking/google; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
      "Cache-Control": "no-store",
    },
  });
}
