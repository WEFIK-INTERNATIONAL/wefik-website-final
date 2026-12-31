// robots.txt for portal.wefik.in (next.config rewrites it here): nothing on
// the team's Workspace should appear in search results. The sign-in pages are
// left crawlable on purpose: a search engine has to fetch them to read their
// "noindex", and a page it is barred from can still be listed by address.
export const dynamic = "force-static";

export function GET() {
  return new Response(
    "User-agent: *\nAllow: /login$\nAllow: /login/reset$\nDisallow: /\n",
    {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    }
  );
}
