import { SEO } from "@/lib/seo";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/studio/",
          "/api/",
          "/studio",
          "/portal/",
          "/portal",
          "/login",
        ],
      },
    ],
    sitemap: `${SEO.domain}/sitemap.xml`,
    host: SEO.domain,
  };
}
