import { SEO } from "@/lib/seo";
import { AI_AND_SEARCH_CRAWLERS } from "@/lib/crawlers";

// Private areas, closed to every crawler. A named group in robots.txt replaces
// the "*" group for that bot, so every group repeats this list.
const PRIVATE = [
  "/studio/",
  "/api/",
  "/studio",
  "/portal/",
  "/portal",
  "/login",
];

export default function robots() {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: AI_AND_SEARCH_CRAWLERS, allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${SEO.domain}/sitemap.xml`,
    host: SEO.domain,
  };
}
