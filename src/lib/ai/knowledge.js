/**
 * WEFIK knowledge used without any AI model:
 *  - offTopicReply: catches clearly unrelated requests before they cost tokens
 *  - offlineAnswer: answers from site data when every model is unavailable,
 *    so the assistant always replies with something useful.
 */

import { SERVICES } from "../services.js";
import { PRODUCTS } from "../products.js";
import { SEO, officeLine } from "../seo.js";

const CONTACT = `**${SEO.contact.email}** · **${SEO.contact.phoneDisplay}** · or the **Contact Team** tab`;

const words = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);

// Words that show a question is about WEFIK or a web/digital project.
const RELATED = new Set([
  "wefik",
  "wefi",
  "you",
  "your",
  "agency",
  "service",
  "services",
  "website",
  "site",
  "web",
  "app",
  "seo",
  "design",
  "develop",
  "development",
  "build",
  "maintenance",
  "crm",
  "software",
  "cloud",
  "server",
  "hosting",
  "domain",
  "shopify",
  "wordpress",
  "ecommerce",
  "store",
  "brand",
  "branding",
  "logo",
  "marketing",
  "ads",
  "google",
  "ranking",
  "audit",
  "price",
  "pricing",
  "cost",
  "quote",
  "budget",
  "timeline",
  "contact",
  "office",
  "address",
  "kolkata",
  "call",
  "meeting",
  "career",
  "careers",
  "job",
  "jobs",
  "hiring",
  "product",
  "products",
  "portfolio",
  "work",
  "works",
  "client",
  "clients",
  "project",
  "business",
  "migration",
  "speed",
  "security",
  "plugin",
  "support",
  ...SERVICES.flatMap((s) => words(s.name)),
  ...PRODUCTS.flatMap((p) => words(p.name)),
]);

const OFF_TOPIC = [
  /\b(write|compose)\b.*\b(essay|poem|story|song|lyrics|letter|speech|assignment)\b/i,
  /\b(homework|assignment|exam|quiz)\b/i,
  /\b(solve|integrate|differentiate|derivative|equation)\b/i,
  /\btranslate\b/i,
  /\b(recipe|cook|weather|horoscope|lottery|cricket score|stock price|bitcoin price)\b/i,
  /\b(tell me a joke|who won|capital of|president of|prime minister of)\b/i,
];

export function offTopicReply(text) {
  const w = words(text);
  if (w.some((x) => RELATED.has(x))) return null;
  if (!OFF_TOPIC.some((re) => re.test(text))) return null;
  return "I can only help with WEFIK: our services, products, projects and how to work with us. For example, ask me about **website design**, **SEO**, **website maintenance** or **our products**.";
}

function score(itemWords, q) {
  return itemWords.reduce((n, w) => n + (q.has(w) ? 1 : 0), 0);
}

const STOP = new Set([
  "and",
  "the",
  "for",
  "web",
  "solutions",
  "development",
  "design",
  "&",
]);

export function offlineAnswer(text) {
  const raw = String(text || "").toLowerCase();
  const q = new Set(words(text));

  if (/\b(price|pricing|cost|quote|budget|charge|rate)s?\b/.test(raw)) {
    return `Every project is priced to its scope, so we don't publish fixed prices. Tell us what you need and we'll send a clear quote: ${CONTACT}, or request one at /contact.\n\nLooking for the best value? Our **Website Maintenance** plans are our most affordable service: /expertise/website-maintenance`;
  }
  if (/\b(address|office|located|location|where|visit)\b/.test(raw)) {
    return `Our offices in Kolkata:\n\n${SEO.offices
      .map((o) => `- **${o.label}:** ${officeLine(o)}`)
      .join("\n")}\n\nReach us at ${CONTACT}.`;
  }
  if (/\b(career|careers|job|jobs|hiring|intern|internship|vacanc)/.test(raw)) {
    return `See open roles at /careers, or email **${SEO.contact.careerEmail}**.`;
  }
  if (/\baudit\b/.test(raw)) {
    return "Get a **free website audit**: we review speed, SEO, security and design, and send you clear fixes. Request it at /free-website-audit";
  }
  if (/\b(portfolio|case stud|past work|works|clients)\b/.test(raw)) {
    return "See our projects and case studies at /works.";
  }

  const service = SERVICES.map((s) => ({
    s,
    n: score(
      words(`${s.name} ${s.slug}`).filter((w) => !STOP.has(w)),
      q
    ),
  })).sort((a, b) => b.n - a.n)[0];
  const product = PRODUCTS.map((p) => ({
    p,
    n: score(words(`${p.name} ${p.slug} ${p.category}`), q),
  })).sort((a, b) => b.n - a.n)[0];

  if (product?.n > 0 && product.n >= (service?.n || 0)) {
    const { p } = product;
    return `**${p.name}** (${p.category}): ${p.tagline}\n\nMore at /products/${p.slug}`;
  }
  if (service?.n > 0) {
    const { s } = service;
    return `**${s.name}**: ${s.metaDescription}\n\nDetails at /expertise/${s.slug}. To discuss your project: ${CONTACT}.`;
  }
  if (/\bseo\b|\brank/.test(raw)) {
    return "We offer SEO for many industries and platforms (local SEO, ecommerce, Shopify, WordPress, AI search and more). Browse them at /seo, or get a free audit at /free-website-audit.";
  }

  return `WEFIK is a digital agency in Kolkata. We offer ${SERVICES.slice(0, 6)
    .map((s) => s.name)
    .join(
      ", "
    )}, website maintenance, SEO and more (/expertise), plus our own products (/products).\n\nFor anything specific, our team will help: ${CONTACT}.`;
}
