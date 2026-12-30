// WEFIK Workspace lives on its own subdomain once NEXT_PUBLIC_PORTAL_URL is
// set (e.g. https://portal.wefik.in). Same app, same deploy: the host decides
// what is shown.
const PORTAL_HOST = (() => {
  try {
    return process.env.NEXT_PUBLIC_PORTAL_URL
      ? new URL(process.env.NEXT_PUBLIC_PORTAL_URL).host
      : "";
  } catch {
    return "";
  }
})();
const MAIN_HOSTS = ["wefik.in", "www.wefik.in"];
const NOINDEX = { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" };

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Build time, used as the sitemap lastmod of code-defined pages.
  env: {
    SITE_BUILD_TIME: new Date().toISOString(),
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 7, // 7 days
    // Some networks (IPv6 NAT64/DNS64) resolve cdn.sanity.io to a 64:ff9b::
    // address, which the image optimizer blocks as "private". Allow it only in
    // local development; production keeps the SSRF protection.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
  },

  experimental: {
    scrollRestoration: false,
    // inlineCss was tried and left off: inlining the stylesheet made the HTML
    // parse task heavier and raised mobile TBT (~450 -> ~900 ms in lab runs).
    inlineCss: false,
    // Import only the icons used, not whole icon packs.
    optimizePackageImports: ["@phosphor-icons/react", "lucide-react"],
  },
  // Gzip from Next itself where a host doesn't compress; Vercel's edge adds
  // Brotli on top for browsers that support it.
  compress: true,
  async headers() {
    const portalHostHeaders = PORTAL_HOST
      ? [{ source: "/:path*", has: [{ type: "host", value: PORTAL_HOST }], headers: [NOINDEX] }]
      : [];
    return [
      ...portalHostHeaders,
      ...["/login", "/login/reset", "/portal", "/portal/:path*", "/api/portal/:path*", "/api/admin/:path*"].map(
        (source) => ({ source, headers: [NOINDEX] })
      ),
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            // Keeps window.opener isolation while still allowing the Google
            // sign-in / cal.com popups to talk back.
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
          {
            // Report-only: never blocks anything. Kept broad on purpose so
            // GTM-managed tags do not log violations; tighten after review.
            key: "Content-Security-Policy-Report-Only",
            value: [
              "default-src 'self' https: data: blob: 'unsafe-inline' 'unsafe-eval'",
              "object-src 'none'",
              "base-uri 'self'",
              "frame-ancestors 'self'",
            ].join("; "),
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value:
              // "interest-cohort" was dropped: browsers no longer know it and
              // log a console error for it on every page.
              "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/_next/static/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        // Brand files are immutable once published: a new logo gets a new
        // filename, so they can be cached hard and served to hotlinkers fast.
        source: "/brand/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value:
              "public, max-age=2592000, s-maxage=31536000, stale-while-revalidate=86400",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
      {
        source: "/fonts/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/sitemap.xml",
        headers: [
          {
            key: "Cache-Control",
            value:
              "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/(opengraph-image|twitter-image)(.*)",
        headers: [
          {
            key: "Cache-Control",
            value:
              "public, max-age=604800, s-maxage=604800, stale-while-revalidate=2592000",
          },
        ],
      },
    ];
  },
  async rewrites() {
    if (!PORTAL_HOST) return [];
    const onPortal = [{ type: "host", value: PORTAL_HOST }];
    return {
      beforeFiles: [
        // And tells search engines to stay out entirely.
        { source: "/robots.txt", has: onPortal, destination: "/portal-robots.txt" },
      ],
    };
  },
  async redirects() {
    // On wefik.in, the sign-in and portal pages move to the subdomain, so
    // login cookies only ever belong to portal.wefik.in.
    const toPortal = PORTAL_HOST
      ? MAIN_HOSTS.flatMap((host) => [
          {
            source: "/login",
            has: [{ type: "host", value: host }],
            destination: `https://${PORTAL_HOST}/login`,
            permanent: false,
          },
          {
            source: "/login/reset",
            has: [{ type: "host", value: host }],
            destination: `https://${PORTAL_HOST}/login/reset`,
            permanent: false,
          },
          {
            source: "/portal/:path*",
            has: [{ type: "host", value: host }],
            destination: `https://${PORTAL_HOST}/portal/:path*`,
            permanent: false,
          },
        ])
      : [];
    // portal.wefik.in opens straight into the Workspace. A redirect, not a
    // rewrite, so the session-refreshing proxy runs on /portal.
    const portalHome = PORTAL_HOST
      ? [
          {
            source: "/",
            has: [{ type: "host", value: PORTAL_HOST }],
            destination: "/portal",
            permanent: false,
          },
        ]
      : [];
    return [
      ...portalHome,
      ...toPortal,
      { source: "/handles", destination: "/socials", permanent: true },
      { source: "/services", destination: "/expertise", permanent: true },
      { source: "/links", destination: "/socials", permanent: true },
      { source: "/blog", destination: "/blogs", permanent: true },
      // Everything a partner or journalist is likely to try for the logo.
      ...[
        "/brand",
        "/brand-assets",
        "/brand-kit",
        "/press",
        "/press-kit",
        "/media-kit",
        "/logo",
        "/logos",
        "/assets",
      ].map((source) => ({
        source,
        destination: "/legal/brand-assets",
        permanent: true,
      })),
      {
        source: "/:path+/",
        destination: "/:path+",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
