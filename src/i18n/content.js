import "server-only";
import { SERVICES } from "@/lib/services";
import { PRODUCTS } from "@/lib/products";
import { getLang } from "./server";
import bn from "./content/bn.json";
import zh from "./content/zh.json";
import hi from "./content/hi.json";
import ar from "./content/ar.json";
import es from "./content/es.json";

// Native copy for the data-driven pages (services, products), keyed by slug.
// English data stays the source: any field a language has not written yet
// shows in English, and fields that are facts (slugs, links, prices,
// images) are never taken from here.
const CONTENT = { bn, zh, hi, ar, es };
const TEXT_FIELDS = [
  // services
  "name",
  "h1",
  "metaTitle",
  "metaDescription",
  "summary",
  "intro",
  "includes",
  "audience",
  "faqs",
  // products (name stays the brand name unless a language writes it)
  "category",
  "platforms",
  "tagline",
  "headline",
  "story",
  "purpose",
  "features",
  "capabilities",
  "useCases",
  "ctaLabel",
];

function localize(item, override) {
  if (!override) return item;
  const out = { ...item };
  for (const f of TEXT_FIELDS) if (override[f] != null) out[f] = override[f];
  // Only the button text of a call to action is language; its URL is not.
  if (override.ctaLabel && item.cta)
    out.cta = { ...item.cta, label: override.ctaLabel };
  delete out.ctaLabel;
  return out;
}

const pick = (lang, kind, slug) => CONTENT[lang]?.[kind]?.[slug];

export const localizedServices = (lang = getLang()) =>
  SERVICES.map((s) => localize(s, pick(lang, "services", s.slug)));

export const getLocalizedService = (slug, lang = getLang()) => {
  const s = SERVICES.find((x) => x.slug === slug);
  return s ? localize(s, pick(lang, "services", slug)) : undefined;
};

export const localizedProducts = (lang = getLang()) =>
  PRODUCTS.map((p) => localize(p, pick(lang, "products", p.slug)));

export const getLocalizedProduct = (slug, lang = getLang()) => {
  const p = PRODUCTS.find((x) => x.slug === slug);
  return p ? localize(p, pick(lang, "products", slug)) : undefined;
};
