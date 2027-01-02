// The visitor's country as the host already knows it from the request
// (Vercel's x-vercel-ip-country header). Used only to suggest a language;
// nothing is stored or logged, and no location permission is asked.
export const dynamic = "force-dynamic";

export function GET(request) {
  const country = request.headers.get("x-vercel-ip-country") || "";
  return Response.json(
    { country: /^[A-Z]{2}$/.test(country) ? country : "" },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
