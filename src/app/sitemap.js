import { getAllBlogs, getAllWorks, getOpenJobs } from "@/sanity/lib/queries";
import { SEO } from "@/lib/seo";
import { SERVICES } from "@/lib/services";
import { PRODUCTS } from "@/lib/products";
import { SEO_PAGES } from "@/lib/seo-pages";
import { INDUSTRIES } from "@/lib/landing/industries";
import { SOLUTIONS } from "@/lib/landing/solutions";
import { LOCATIONS } from "@/lib/landing/locations";
import { ALL_ASSETS, absoluteAsset, imageAddress } from "@/lib/brand";
import { urlFor } from "@/sanity/lib/image";
import { LANG_CODES, isTranslatedPath } from "@/i18n/config";
import { alternatesFor, langUrl } from "@/i18n/metadata";

export const revalidate = 3600;

// Cover image of a CMS entry for the image sitemap (Google Images).
function coverImages(doc) {
  if (doc.cover?.src && !doc.cover.src.endsWith(".svg")) {
    return {
      images: [
        doc.cover.src.startsWith("http")
          ? doc.cover.src
          : `${SEO.domain}${doc.cover.src}`,
      ],
    };
  }
  if (!doc.coverImage?.asset) return {};
  try {
    return { images: [urlFor(doc.coverImage).width(1200).url()] };
  } catch {
    return {};
  }
}

export default async function sitemap() {
  const baseUrl = SEO.domain;
  // Code-defined pages change only when the site is deployed, so their
  // lastmod is the build time (set in next.config.mjs), not "now" on every
  // regeneration, which search engines learn to ignore.
  const now = process.env.SITE_BUILD_TIME || new Date().toISOString();

  const staticRoutes = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/verify`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/agency`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/expertise`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/works`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blogs`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/careers`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/socials`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/seo`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...SEO_PAGES.map((p) => ({
      url: `${baseUrl}/seo/${p.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    })),
    {
      url: `${baseUrl}/products`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...PRODUCTS.map((p) => {
      // Real product logo and screenshots, so they can show in Google Images.
      const images = [p.logo, ...(p.screenshots ?? []).map((shot) => shot.src)]
        .filter(Boolean)
        .map((src) => `${baseUrl}${src}`);
      return {
        url: `${baseUrl}/products/${p.slug}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.8,
        ...(images.length ? { images } : {}),
      };
    }),
    {
      url: `${baseUrl}/free-website-audit`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },

    {
      // Every brand file is listed as an image of this page, so a search for
      // "wefik logo" in Google Images lands on the library, not on a stray
      // screenshot from somewhere else.
      url: `${baseUrl}/legal/brand-assets`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
      images: [
        ...new Set(
          ALL_ASSETS.flatMap((a) =>
            a.cloud
              ? [imageAddress(a.files[0])]
              : [
                  a.preview,
                  ...a.files
                    .filter((f) => !f.href.endsWith(".ico"))
                    .map((f) => f.href),
                ]
          )
        ),
      ].map((src) => absoluteAsset(baseUrl, src)),
    },
    {
      url: `${baseUrl}/legal/privacy-policy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/legal/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/legal/cookiepolicy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${baseUrl}/ai-instructions`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/security`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/legal/data-protection`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${baseUrl}/legal/imprint`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${baseUrl}/legal/refund-cancellation-policy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];

  let blogRoutes = [];
  let workRoutes = [];
  let careerRoutes = [];

  try {
    const [blogs, works, jobs] = await Promise.all([
      getAllBlogs(),
      getAllWorks(),
      getOpenJobs(),
    ]);

    blogRoutes = blogs.map((post) => ({
      url: `${baseUrl}/blogs/${post.slug.current}`,
      lastModified: post._updatedAt ?? post.publishedAt ?? now,
      changeFrequency: "monthly",
      priority: 0.7,
      ...coverImages(post),
    }));

    workRoutes = works.map((work) => ({
      url: `${baseUrl}/works/${work.slug.current}`,
      lastModified: work._updatedAt ?? now,
      changeFrequency: "monthly",
      priority: 0.8,
      ...coverImages(work),
    }));

    careerRoutes = jobs.map((job) => ({
      url: `${baseUrl}/careers/${job.slug.current}`,
      lastModified: job.postedAt ?? now,
      changeFrequency: "weekly",
      priority: 0.6,
    }));
  } catch (err) {
    console.error("[sitemap] Failed to fetch dynamic routes:", err);
  }

  const serviceRoutes = SERVICES.map((s) => ({
    url: `${baseUrl}/expertise/${s.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  // Industry, solution and location pages, each with its directory page.
  const landingRoutes = [
    ["industries", INDUSTRIES],
    ["solutions", SOLUTIONS],
    ["locations", LOCATIONS],
  ].flatMap(([section, pages]) => [
    {
      url: `${baseUrl}/${section}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...pages.map((p) => ({
      url: `${baseUrl}/${section}/${p.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    })),
  ]);

  const all = [
    ...staticRoutes,
    ...serviceRoutes,
    ...landingRoutes,
    ...blogRoutes,
    ...workRoutes,
    ...careerRoutes,
  ];
  // Pages that exist in every language are listed once per language, each
  // pointing to all its versions (hreflang), so search engines pair them.
  return all.flatMap((entry) => {
    const path = entry.url.slice(baseUrl.length).replace(/\/$/, "") || "/";
    if (!isTranslatedPath(path)) return [entry];
    const { languages } = alternatesFor(path);
    return LANG_CODES.map((lang) => ({
      ...entry,
      url: langUrl(path, lang),
      alternates: { languages },
    }));
  });
}
