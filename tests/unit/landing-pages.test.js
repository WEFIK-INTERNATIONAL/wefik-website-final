import { describe, expect, it } from "vitest";
import { INDUSTRIES, INDUSTRY_GROUPS } from "@/lib/landing/industries";
import { SOLUTIONS } from "@/lib/landing/solutions";
import { LOCATIONS, CLIENT_COUNTRIES } from "@/lib/landing/locations";
import { SERVICES } from "@/lib/services";
import { SEO_PAGES } from "@/lib/seo-pages";
import { PRODUCTS } from "@/lib/products";
import { CLIENT_WORKS } from "@/lib/client-works";

// Case studies live in the CMS; this is the published list (28 Dec 2026).
const CMS_WORKS = [
  "adsoc",
  "braindx",
  "frontrunner-pro",
  "funnel-pixels",
  "gnit-guru-nanak-institute-of-technology",
  "loop-stock-wear",
  "market-dojo",
  "nelson-park",
  "niva-homoeo",
  "r-jayabalan-legal-services",
  "retrosan",
  "trentfash",
  "yard-runners",
];
const WORKS = new Set([
  ...CMS_WORKS,
  ...CLIENT_WORKS.map((w) => w.slug.current),
]);
const has = (list, key = "slug") => new Set(list.map((x) => x[key]));
const SVC = has(SERVICES),
  SEO = has(SEO_PAGES),
  PROD = has(PRODUCTS),
  IND = has(INDUSTRIES),
  SOL = has(SOLUTIONS);

const ALL = [...INDUSTRIES, ...SOLUTIONS, ...LOCATIONS];

describe("industry, solution and location pages: quality gate", () => {
  it("each page has its own slug, title and description", () => {
    const titles = [
      ...ALL.map((p) => p.metaTitle),
      ...SERVICES.map((s) => s.metaTitle),
    ];
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(ALL.map((p) => p.metaDescription)).size).toBe(ALL.length);
    for (const list of [INDUSTRIES, SOLUTIONS, LOCATIONS])
      expect(has(list).size).toBe(list.length);
    for (const p of ALL) {
      expect(p.metaTitle.length, p.slug).toBeLessThanOrEqual(62);
      expect(p.metaDescription.length, p.slug).toBeGreaterThanOrEqual(110);
      expect(p.metaDescription.length, p.slug).toBeLessThanOrEqual(175);
    }
  });

  it("each industry and solution page has enough substance", () => {
    for (const p of [...INDUSTRIES, ...SOLUTIONS]) {
      expect(p.intro, p.slug).toHaveLength(2);
      expect(p.challenges.length, p.slug).toBeGreaterThanOrEqual(4);
      expect(p.builds.length, p.slug).toBeGreaterThanOrEqual(6);
      expect(p.audience.length, p.slug).toBeGreaterThanOrEqual(4);
      expect(p.faqs.length, p.slug).toBeGreaterThanOrEqual(3);
      // proof: a real case study or a WEFIK product behind every page
      expect(
        p.works.length + p.products.length + (p.ownTool ? 1 : 0),
        p.slug
      ).toBeGreaterThan(0);
    }
    for (const i of INDUSTRIES)
      expect(INDUSTRY_GROUPS.map(([g]) => g)).toContain(i.group);
  });

  it("links only to pages and case studies that exist", () => {
    for (const p of ALL) {
      for (const w of p.works)
        expect(WORKS.has(w), `${p.slug} -> work ${w}`).toBe(true);
      for (const s of p.services)
        expect(SVC.has(s), `${p.slug} -> service ${s}`).toBe(true);
      for (const s of p.seo ?? [])
        expect(SEO.has(s), `${p.slug} -> seo ${s}`).toBe(true);
      for (const s of p.products ?? [])
        expect(PROD.has(s), `${p.slug} -> product ${s}`).toBe(true);
      for (const s of p.solutions ?? [])
        expect(SOL.has(s), `${p.slug} -> solution ${s}`).toBe(true);
      for (const s of p.industries ?? [])
        expect(IND.has(s), `${p.slug} -> industry ${s}`).toBe(true);
    }
    for (const [, works] of CLIENT_COUNTRIES)
      for (const w of works) expect(WORKS.has(w), w).toBe(true);
  });

  it("no sentence is copied between pages (no keyword-swapped pages)", () => {
    const seen = new Map();
    for (const p of ALL) {
      const text = [
        ...p.intro,
        ...(p.challenges ?? []).flat(),
        ...(p.builds ?? []).flat(),
        ...p.faqs.flat(),
      ].join(" ");
      for (const s of text
        .split(/(?<=[.!?])\s+/)
        .filter((s) => s.length > 50)) {
        expect(
          seen.get(s) ?? p.slug,
          `"${s}" in ${seen.get(s)} and ${p.slug}`
        ).toBe(p.slug);
        seen.set(s, p.slug);
      }
    }
  });

  it("location pages never claim a local office", () => {
    for (const l of LOCATIONS) {
      const text = [...l.intro, ...l.faqs.flat()].join(" ");
      expect(text).toMatch(/Kolkata/);
      expect(text).not.toMatch(
        /our (office|team) in (the )?(UK|US|London|New York)/i
      );
    }
  });
});
