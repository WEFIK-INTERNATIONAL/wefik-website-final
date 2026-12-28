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
    cover: {
      src: "/works/bollywood-bites/home.webp",
      alt: "Bollywood Bites home page: Finest Indian Taste, with Order online and Book a table buttons",
    },
    gallery: [
      { src: "/works/bollywood-bites/home2.webp", alt: "Bollywood Bites home page: restaurant, catering and food truck sections" },
      { src: "/works/bollywood-bites/menu.webp", alt: "Bollywood Bites menus page" },
      { src: "/works/bollywood-bites/catering.webp", alt: "Bollywood Bites catering services page" },
    ],
  },
  {
    title: "AI Content Pipeline for WordPress",
    slug: { current: "ai-content-pipeline-wordpress" },
    category: category("SaaS & Technology", "saas-and-technology"),
    completedAt: "2026-01-17",
    description:
      "For an Upwork client running a WordPress site with AI-written content, we worked on the bridge between Google Gemini and the live site: Node.js scripts that turn Gemini output into clean, responsive Gutenberg blocks, a staging and review step so AI content never goes straight to production, and fixes for existing WordPress bugs.",
    tags: ["WordPress", "Node.js", "Gemini AI", "Gutenberg", "Automation"],
    cover: { src: "/works/ai-content-pipeline-wordpress/cover.svg", alt: "" },
  },
  {
    title: "React and Python Apps Rebuilt in WordPress",
    slug: { current: "react-python-apps-to-wordpress" },
    category: category("SaaS & Technology", "saas-and-technology"),
    completedAt: "2026-03-18",
    description:
      "An Upwork client asked us to move two web apps, one in React and one in Python, onto WordPress using plugins, so their team could run them without a developer. We delivered the first pages, then came back for a second engagement of bug fixes, debugging and more pages, finished in March 2026.",
    tags: ["WordPress", "React", "Python", "Migration", "Maintenance"],
    cover: { src: "/works/react-python-apps-to-wordpress/cover.svg", alt: "" },
  },
  {
    title: "Figma to WordPress for an Ad Agency",
    slug: { current: "figma-to-wordpress-ad-agency" },
    category: category("Corporate / Business", "corporate-business"),
    completedAt: "2025-06-25",
    description:
      "An urgent build for an advertising agency on Upwork: their approved Figma design turned into a responsive WordPress website, with a home page, inner pages such as about, services and contact, and the animations from the design. They then hired us again to fix a custom WordPress plugin so changes made in the admin panel showed correctly on the live site.",
    tags: ["WordPress", "Figma to Web", "Elementor", "Custom Plugin", "PHP"],
    cover: { src: "/works/figma-to-wordpress-ad-agency/cover.svg", alt: "" },
  },
  {
    title: "Home Appliance Repair Service Website",
    slug: { current: "appliance-repair-service-website" },
    category: category("Services", "services"),
    completedAt: "2025-05-10",
    description:
      "A professional WordPress website for a home appliance repair business, built for an Upwork client: home, about, services and contact pages, a quick service request form, a join-as-partner form, and the terms, refund and privacy pages the business needs.",
    tags: ["WordPress", "Service Business", "Lead Forms", "Responsive"],
    cover: { src: "/works/appliance-repair-service-website/cover.svg", alt: "" },
  },
  {
    title: "Salankara.store",
    slug: { current: "salankara-store" },
    category: category("E-Commerce & Fashion", "e-commerce-and-fashion"),
    completedAt: "2023-11-26",
    description:
      "Salankara.store, an online store, was WEFIK's first client. In November 2023 we quoted for and invoiced our first project for them, invoice WFK23015C001: customer number one in WEFIK's books.",
    tags: ["E-Commerce", "Online Store", "First Client"],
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
  const merged = [...list, ...CLIENT_WORKS.filter((w) => !have.has(w.slug.current))];
  const time = (w) => (w.completedAt ? Date.parse(w.completedAt) : 0);
  return merged.sort((a, b) => time(b) - time(a));
}
