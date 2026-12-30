import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { parseArticle, toPortableText } from "../../scripts/blog/markdown.mjs";

const spans = (b) => b.children.map((c) => c.text).join("");

describe("article markdown to Sanity", () => {
  it("reads front matter", () => {
    const a = parseArticle('---\ntitle: "A: B"\nslug: a-b\n---\nHello');
    expect(a.meta).toEqual({ title: "A: B", slug: "a-b" });
    expect(a.body.trim()).toBe("Hello");
  });

  it("makes headings, paragraphs, bullets, bold and links", () => {
    const blocks = toPortableText(
      "Intro **bold** and [site](https://x.in).\n\n## Head\n\n- **One:** first\n- Two"
    );
    expect(blocks.map((b) => [b.style, b.listItem ?? null])).toEqual([
      ["normal", null],
      ["h2", null],
      ["normal", "bullet"],
      ["normal", "bullet"],
    ]);
    expect(spans(blocks[0])).toBe("Intro bold and site.");
    expect(blocks[0].children[1].marks).toEqual(["strong"]);
    const link = blocks[0].children.find((c) => c.text === "site");
    const def = blocks[0].markDefs.find((d) => d._key === link.marks[0]);
    expect(def).toMatchObject({ _type: "link", href: "https://x.in" });
    expect(blocks[2].children[0]).toMatchObject({
      text: "One:",
      marks: ["strong"],
    });
    // every block and span has a unique key
    const keys = blocks.flatMap((b) => [
      b._key,
      ...b.children.map((c) => c._key),
    ]);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("every article is complete: no placeholders, every field set", () => {
    for (const f of fs
      .readdirSync("content/blog")
      .filter((f) => f.endsWith(".md"))) {
      const src = fs.readFileSync(`content/blog/${f}`, "utf8");
      const { meta, body } = parseArticle(src);
      for (const k of ["title", "slug", "category", "excerpt", "coverAlt"])
        expect(meta[k], `${f} ${k}`).toBeTruthy();
      expect(f).toBe(`${meta.slug}.md`);
      expect(fs.existsSync(`content/blog/${meta.slug}.jpg`), `${f} cover`).toBe(
        true
      );
      expect(src).not.toMatch(/\[YOU|TODO|TBD|lorem/i);
      expect(toPortableText(body).length).toBeGreaterThan(8);
    }
  });
});

import { toPortableText as tpt } from "../../scripts/blog/markdown.mjs";
describe("numbered lists and quotes", () => {
  it("turns numbered lines into a numbered list and > into a quote", () => {
    const out = tpt("1. One\n2. Two\n\n> Note here");
    expect(out.map((b) => [b.listItem ?? b.style, b.children[0].text])).toEqual(
      [
        ["number", "One"],
        ["number", "Two"],
        ["blockquote", "Note here"],
      ]
    );
  });
});

// Scheduled articles (those with publishAt) meet the programme's rules:
// docs/superpowers/specs/2026-12-29-scheduled-blog-design.md
describe("scheduled articles: quality gate", () => {
  const CATEGORIES = [
    "ai-and-technology",
    "saas-and-technology",
    "e-commerce-and-fashion",
    "healthcare-and-wellness",
    "education",
    "legal-and-professional-services",
    "corporate-business",
    "services",
    "general",
    "government-and-ngo",
  ];
  const TYPES = ["guide", "trend", "product", "concept", "case"];
  const all = fs
    .readdirSync("content/blog")
    .filter((f) => f.endsWith(".md"))
    .map((f) => ({
      f,
      ...parseArticle(fs.readFileSync(`content/blog/${f}`, "utf8")),
    }))
    .filter((a) => a.meta.publishAt);

  it("has the right fields and enough substance", () => {
    for (const { f, meta, body } of all) {
      expect(CATEGORIES, f).toContain(meta.category);
      expect(TYPES, f).toContain(meta.type);
      expect(meta.keyword, f).toBeTruthy();
      expect(Number.isNaN(Date.parse(meta.publishAt)), f).toBe(false);
      expect(meta.title.length, f).toBeLessThanOrEqual(90);
      expect(meta.excerpt.length, f).toBeGreaterThanOrEqual(100);
      expect(meta.excerpt.length, f).toBeLessThanOrEqual(230);
      expect(body.split(/\s+/).length, `${f} words`).toBeGreaterThanOrEqual(
        450
      );
      // links to at least one WEFIK page
      expect(body, f).toMatch(/\]\(\/[a-z]/);
      // concept pieces say so in the title
      if (meta.type === "concept")
        expect(meta.title, f).toMatch(/^(Concept|Idea)/);
      // a percentage needs a linked source on the same line
      for (const line of body.split("\n"))
        if (/\d\s?%/.test(line))
          expect(line, `${f}: unsourced %`).toMatch(/\]\(https?:\/\//);
    }
  });

  it("links only to blog posts that are live before it", () => {
    const LIVE = [
      "why-wefik",
      "why-startups-fail-at-hiring-and-fixes",
      "ai-revolution-in-business-2026-complete-guide-to-ai-automation-and-growth",
      "bollywood-bites-restaurant-website-redesign",
      "how-to-turn-long-videos-into-short-clips",
    ];
    const when = Object.fromEntries(
      all.map((a) => [a.meta.slug, Date.parse(a.meta.publishAt)])
    );
    for (const { f, meta, body } of all)
      for (const [, slug] of body.matchAll(/\]\(\/blogs\/([a-z0-9-]+)\)/g)) {
        if (LIVE.includes(slug)) continue;
        expect(
          when[slug],
          `${f} links to unwritten /blogs/${slug}`
        ).toBeDefined();
        expect(
          when[slug] < Date.parse(meta.publishAt),
          `${f} links to later post ${slug}`
        ).toBe(true);
      }
  });

  it("never repeats a title, keyword or publish time", () => {
    for (const k of ["title", "keyword", "publishAt", "slug"]) {
      const v = all.map((a) => a.meta[k].toLowerCase());
      expect(new Set(v).size, k).toBe(v.length);
    }
  });
});
