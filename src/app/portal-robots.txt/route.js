// robots.txt for portal.wefik.in (next.config rewrites it here): nothing on
// the team's Workspace should appear in search results.
export const dynamic = "force-static";

export function GET() {
  return new Response("User-agent: *\nDisallow: /\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
