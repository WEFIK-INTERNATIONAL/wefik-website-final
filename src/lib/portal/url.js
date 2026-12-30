// Where the WEFIK Workspace sign-in lives. Once portal.wefik.in is added in
// Vercel, set NEXT_PUBLIC_PORTAL_URL=https://portal.wefik.in; until then it
// is served from /login on the main site.
export const PORTAL_ENABLED = process.env.NEXT_PUBLIC_PORTAL_ENABLED === "true";

export const PORTAL_URL = (process.env.NEXT_PUBLIC_PORTAL_URL || "").replace(
  /\/+$/,
  ""
);

export const PORTAL_LOGIN_HREF = PORTAL_URL ? `${PORTAL_URL}/login` : "/login";
