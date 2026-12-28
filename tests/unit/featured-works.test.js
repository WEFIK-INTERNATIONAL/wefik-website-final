import { describe, expect, it } from "vitest";
import { featuredWorkHref, featuredSwap } from "@/lib/featured-works";
import { normalizePath } from "@/hooks/usePagePath";
import { hasPii } from "@/lib/ai/redact";

const works = [
  { slug: { current: "niva-homoeo" }, title: "Niva Homoeo" },
  { slug: { current: "braindx" }, title: "BrainDx" },
  { slug: { current: "storyfinder" }, title: "StoryFinder" },
];
const featured = (slug) => ({ slug: slug && { current: slug } });

describe("featuredWorkHref", () => {
  it("links to the project even when the CMS slug is spelled differently", () => {
    expect(featuredWorkHref(featured("nivahomoeo"), works)).toBe(
      "/works/niva-homoeo"
    );
    expect(featuredWorkHref(featured("braindx"), works)).toBe("/works/braindx");
  });

  it("never opens a different project when the CMS slug is wrong", () => {
    // The live StoryFinder card was saved with the slug "braindx".
    expect(
      featuredWorkHref(
        { title: "StoryFinder Portfolio", slug: { current: "braindx" } },
        works
      )
    ).toBe("/works/storyfinder");
    expect(
      featuredWorkHref(
        { title: "Something Else", slug: { current: "braindx" } },
        works
      )
    ).toBe("/works");
    expect(
      featuredWorkHref(
        { title: "NivaHomoeo  Store", slug: { current: "nivahomoeo" } },
        works
      )
    ).toBe("/works/niva-homoeo");
  });

  it("falls back to the list when there is no project page", () => {
    expect(featuredWorkHref(featured("techverse-2-0"), works)).toBe("/works");
    expect(featuredWorkHref(featured(null), works)).toBe("/works");
    expect(featuredWorkHref(featured("x"), [])).toBe("/works");
  });
});

describe("featuredSwap", () => {
  const all = [
    { slug: { current: "bollywood-bites" }, title: "Bollywood Bites" },
    { slug: { current: "adsoc" }, title: "ADSOC" },
  ];
  it("shows Bollywood Bites and ADSOC in the ZoroX and TechVerse slots", () => {
    expect(featuredSwap({ title: "ZoroX Landing Page" }, all).title).toBe(
      "Bollywood Bites"
    );
    expect(featuredSwap({ title: "TechVerse 2.0 " }, all).title).toBe("ADSOC");
  });
  it("leaves other slots, and slots whose case study is missing, alone", () => {
    expect(featuredSwap({ title: "StoryFinder Portfolio" }, all)).toBeNull();
    expect(featuredSwap({ title: "TechVerse 2.0" }, [])).toBeNull();
    expect(featuredSwap({}, all)).toBeNull();
  });
});

describe("normalizePath", () => {
  it("treats the regenerated home page path as /", () => {
    expect(normalizePath("/index")).toBe("/");
    expect(normalizePath("/works")).toBe("/works");
  });
});

describe("hasPii", () => {
  it("gives the same answer every time it is called", () => {
    const text = "mail me at a@b.com";
    expect([hasPii(text), hasPii(text), hasPii(text)]).toEqual([
      true,
      true,
      true,
    ]);
  });
});
