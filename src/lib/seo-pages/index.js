import { INDUSTRY_SEO } from "./industries";
import { SPECIALIZED_SEO } from "./specialized";

export const SEO_HUB_PATH = "/seo";

// Directory groups, in display order.
export const SEO_GROUPS = [
  {
    id: "core",
    title: "SEO Services",
    blurb: "Full-service, managed and one-off SEO.",
  },
  {
    id: "industry",
    title: "SEO by Industry",
    blurb: "SEO built around how customers in your industry search.",
  },
  {
    id: "local",
    title: "Local & Maps SEO",
    blurb: "Win nearby customers on Google Maps and local search.",
  },
  {
    id: "ai",
    title: "Search Engine & AI SEO",
    blurb: "Visibility on Google, YouTube and AI assistants.",
  },
  {
    id: "platform",
    title: "Platform & Technology SEO",
    blurb: "SEO for the platform or framework your site runs on.",
  },
];

export const SEO_PAGES = [
  ...SPECIALIZED_SEO,
  ...INDUSTRY_SEO.map((p) => ({ ...p, group: "industry" })),
];

export const getSeoPage = (slug) => SEO_PAGES.find((p) => p.slug === slug);

export const seoPagesInGroup = (id) => SEO_PAGES.filter((p) => p.group === id);

export const seoPath = (slug) => `${SEO_HUB_PATH}/${slug}`;

// How WEFIK runs an SEO engagement; worded for the page's audience.
export const seoApproach = (page) => [
  [
    "Audit & research",
    `We review your site, competitors and the searches that matter for ${page.audience}.`,
  ],
  [
    "Strategy",
    `A prioritised ${page.name} plan with clear goals, keywords and timelines.`,
  ],
  [
    "Implementation",
    "Our SEO specialists and developers make the changes, from code to content.",
  ],
  [
    "Measure & improve",
    "Monthly reporting on rankings, traffic and leads, and the next steps.",
  ],
];
