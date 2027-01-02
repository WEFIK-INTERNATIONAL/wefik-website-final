import { saveConnection } from "@/lib/booking/google";
import { googleRedirectUri } from "@/lib/booking/admin";

export const dynamic = "force-dynamic";

const page = (title, text, status = 200) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>${title}</title><body style="font:16px system-ui;max-width:520px;margin:80px auto;padding:0 20px"><h1 style="font-size:22px">${title}</h1><p>${text}</p></body>`,
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    }
  );

const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]
  );

export async function GET(request) {
  const url = new URL(request.url);
  const state = url.searchParams.get("state");
  const cookie = request.headers
    .get("cookie")
    ?.match(/(?:^|;\s*)wefik_gstate=([^;]+)/)?.[1];
  if (!state || !cookie || state !== cookie)
    return page("Link expired", "Start again from the connect link.", 400);
  if (url.searchParams.get("error"))
    return page("Not connected", "Google access was not allowed.", 400);
  try {
    const email = await saveConnection(
      url.searchParams.get("code"),
      googleRedirectUri()
    );
    return page(
      "Calendar connected",
      `Bookings now use ${esc(email)}. You can close this tab.`
    );
  } catch (e) {
    return page(
      "Not connected",
      esc(e.message || "Something went wrong."),
      400
    );
  }
}
