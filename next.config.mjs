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
  },
  async headers() {
    return [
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
  async redirects() {
    return [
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
