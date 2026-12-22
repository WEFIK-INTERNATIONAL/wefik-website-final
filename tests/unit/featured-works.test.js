import { describe, expect, it } from "vitest";
import { featuredWorkHref } from "@/lib/featured-works";
import { normalizePath } from "@/hooks/usePagePath";
import { hasPii } from "@/lib/ai/redact";

const works = [
  { slug: { current: "niva-homoeo" } },
  { slug: { current: "braindx" } },
];
const featured = (slug) => ({ slug: slug && { current: slug } });

describe("featuredWorkHref", () => {
  it("links to the project even when the CMS slug is spelled differently", () => {
    expect(featuredWorkHref(featured("nivahomoeo"), works)).toBe(
      "/works/niva-homoeo"
    );
    expect(featuredWorkHref(featured("braindx"), works)).toBe("/works/braindx");
  });

  it("falls back to the list when there is no project page", () => {
    expect(featuredWorkHref(featured("techverse-2-0"), works)).toBe("/works");
    expect(featuredWorkHref(featured(null), works)).toBe("/works");
    expect(featuredWorkHref(featured("x"), [])).toBe("/works");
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
