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

  it("the two articles are complete: no placeholders, every field set", () => {
    for (const f of fs
      .readdirSync("content/blog")
      .filter((f) => f.endsWith(".md"))) {
      const src = fs.readFileSync(`content/blog/${f}`, "utf8");
      const { meta, body } = parseArticle(src);
      for (const k of [
        "title",
        "slug",
        "category",
        "excerpt",
        "cover",
        "coverAlt",
      ])
        expect(meta[k], `${f} ${k}`).toBeTruthy();
      expect(f).toBe(`${meta.slug}.md`);
      expect(fs.existsSync(`content/blog/${meta.slug}.jpg`)).toBe(true);
      expect(src).not.toMatch(/\[YOU|TODO|TBD/);
      expect(toPortableText(body).length).toBeGreaterThan(8);
    }
  });
});
