import { SECURITY_EMAIL, SECURITY_PATH } from "@/lib/security/report";

// RFC 9116 security.txt: where to report vulnerabilities. "Expires" is kept
// about a year ahead of each deploy, as the RFC recommends.
export const dynamic = "force-static";

const SITE = "https://www.wefik.in";

export function GET() {
  const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
  expires.setUTCHours(0, 0, 0, 0);
  const body = [
    `Contact: ${SITE}${SECURITY_PATH}#report`,
    `Contact: mailto:${SECURITY_EMAIL}`,
    `Expires: ${expires.toISOString()}`,
    "Preferred-Languages: en",
    `Canonical: ${SITE}/.well-known/security.txt`,
    `Policy: ${SITE}${SECURITY_PATH}`,
    "",
  ].join("\n");
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
