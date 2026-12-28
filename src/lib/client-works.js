// Client projects kept in code, shown on /works next to the case studies in
// the CMS (Sanity). They have the same shape as a CMS "work", plus local
// images: `cover` and `gallery` hold paths under /public instead of Sanity
// assets.
//
// Every fact here comes from the project's own records: the Upwork contract,
// the project's repository, or WEFIK's invoice. Nothing is estimated. Upwork
// clients who are private people are not named.
//
// A CMS work with the same slug always wins, so moving one of these into the
// CMS later needs no code change.

const category = (title, slug) => ({ title, slug: { current: slug } });

export const CLIENT_WORKS = [
  {
    title: "Bollywood Bites",
    slug: { current: "bollywood-bites" },
    category: category("Food & Hospitality", "food-and-hospitality"),
    completedAt: "2026-07-25",
    description:
      "A complete redesign for Bollywood Bites, a modern Indian restaurant in Westwood, Los Angeles, that also runs catering and food trucks. We designed and built a new mobile-first website in Next.js with GSAP motion: a cinematic home page, separate menus for the restaurant, lunch, food truck and weddings, catering and food-truck pages, reservations, press and media, all set up for search.",
    tags: ["Restaurant", "Web Design", "Next.js", "GSAP", "SEO"],
    projectUrl: "https://thebollywoodbites.com",
    cover: {
      src: "/works/bollywood-bites/home.webp",
      alt: "Bollywood Bites home page: Finest Indian Taste, with Order online and Book a table buttons",
    },
    gallery: [
      {
        src: "/works/bollywood-bites/home2.webp",
        alt: "Bollywood Bites home page: restaurant, catering and food truck sections",
      },
      {
        src: "/works/bollywood-bites/menu.webp",
        alt: "Bollywood Bites menus page",
      },
      {
        src: "/works/bollywood-bites/catering.webp",
        alt: "Bollywood Bites catering services page",
      },
    ],
  },
  {
    title: "StoryFinder",
    slug: { current: "storyfinder" },
    category: category("Photography & Portfolio", "photography-and-portfolio"),
    completedAt: "2026-04-10",
    description:
      "An interactive photography portfolio for Supratik Sahis, a visual storyteller from Bankura based in Kolkata. We built it in Next.js with a Sanity CMS so he can publish his own work, GSAP and Lenis for smooth scroll storytelling, and a WebGL gallery in React Three Fiber. It has galleries for portrait, documentary, editorial and wildlife work, a featured section, before-and-after edits, a blog, and photos that are watermarked automatically.",
    tags: ["Next.js", "Sanity", "GSAP", "React Three Fiber", "Photography"],
    // The cover already used for StoryFinder on the home page, from WEFIK's CMS.
    cover: {
      src: "https://cdn.sanity.io/images/31yqrqxn/wefik-db/a841a1d3922952915942c39292b8787bc24ca1b7-2752x1536.png",
      alt: "StoryFinder photography portfolio",
    },
  },
  {
    title: "Home Appliance Repair Service Website",
    slug: { current: "appliance-repair-service-website" },
    category: category("Services", "services"),
    completedAt: "2025-05-10",
    description:
      "A professional WordPress website for a home appliance repair business, built for an Upwork client: home, about, services and contact pages, a quick service request form, a join-as-partner form, and the terms, refund and privacy pages the business needs.",
    tags: ["WordPress", "Service Business", "Lead Forms", "Responsive"],
    cover: {
      src: "/works/appliance-repair-service-website/cover.svg",
      alt: "",
    },
  },
  {
    title: "Salankara.store",
    slug: { current: "salankara-store" },
    category: category("General", "general"),
    completedAt: "2023-11-26",
    description:
      "Salankara.store was WEFIK's first client. In November 2023 we built their website under our Social Sites & Personal Website service, and it became invoice WFK23015C001: customer number one in WEFIK's books.",
    tags: ["Web Development", "Website", "First Client"],
    cover: { src: "/works/salankara-store/cover.svg", alt: "" },
  },
];

export function getClientWork(slug) {
  return CLIENT_WORKS.find((w) => w.slug.current === slug) ?? null;
}

/** CMS works first, then the code-kept ones it doesn't already have, newest first. */
export function mergeWorks(cmsWorks) {
  const list = Array.isArray(cmsWorks) ? cmsWorks : [];
  const have = new Set(list.map((w) => w.slug?.current));
  const merged = [
    ...list,
    ...CLIENT_WORKS.filter((w) => !have.has(w.slug.current)),
  ];
  const time = (w) => (w.completedAt ? Date.parse(w.completedAt) : 0);
  return merged.sort((a, b) => time(b) - time(a));
}
