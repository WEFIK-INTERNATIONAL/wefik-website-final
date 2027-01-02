import { describe, it, expect } from "vitest";
import {
  localizeHref,
  switchLangPath,
  langFromPath,
  stripLang,
  suggestLang,
  isTranslatedPath,
} from "@/i18n/config";
import { makeT } from "@/i18n/t";

describe("t()", () => {
  it("uses the language's text, falling back to English", () => {
    const t = makeT({ "a.b": "নমস্কার" });
    expect(t("a.b", "Hello")).toBe("নমস্কার");
    expect(t("missing", "Hello")).toBe("Hello");
    expect(makeT(null)("a.b", "Hello")).toBe("Hello");
  });
  it("fills variables", () => {
    expect(makeT({ k: "{n} প্রকল্প" })("k", "{n} projects", { n: 5 })).toBe(
      "5 প্রকল্প"
    );
    expect(makeT(null)("k", "{n} projects", { n: 5 })).toBe("5 projects");
  });
});

describe("links", () => {
  it("prefixes translated pages only", () => {
    expect(localizeHref("/", "bn")).toBe("/bn");
    expect(localizeHref("/expertise/web-design", "bn")).toBe(
      "/bn/expertise/web-design"
    );
    expect(localizeHref("/products", "ar")).toBe("/ar/products");
    expect(localizeHref("/industries/healthcare", "bn")).toBe(
      "/bn/industries/healthcare"
    );
    expect(localizeHref("/blogs/some-post", "bn")).toBe("/blogs/some-post");
    expect(localizeHref("/contact#form", "hi")).toBe("/hi/contact#form");
  });
  it("leaves English, external, anchors and already-prefixed links", () => {
    expect(localizeHref("/agency", "en")).toBe("/agency");
    expect(localizeHref("https://x.com", "bn")).toBe("https://x.com");
    expect(localizeHref("#top", "bn")).toBe("#top");
    expect(localizeHref("/bn/agency", "bn")).toBe("/bn/agency");
  });
  it("reads and strips the language", () => {
    expect(langFromPath("/bn/agency")).toBe("bn");
    expect(langFromPath("/agency")).toBe("en");
    expect(langFromPath("/blogs")).toBe("en");
    expect(stripLang("/zh/products/tillivo")).toBe("/products/tillivo");
    expect(stripLang("/zh")).toBe("/");
  });
  it("switches to the same page, or the language home when not translated", () => {
    expect(switchLangPath("/bn/agency", "ar")).toBe("/ar/agency");
    expect(switchLangPath("/bn/agency", "en")).toBe("/agency");
    expect(switchLangPath("/blogs/some-post", "bn")).toBe("/bn");
    expect(switchLangPath("/industries/retail", "bn")).toBe(
      "/bn/industries/retail"
    );
    expect(switchLangPath("/", "es")).toBe("/es");
  });
  it("knows the wave-1 pages", () => {
    expect(isTranslatedPath("/careers")).toBe(true);
    expect(isTranslatedPath("/careers/some-job")).toBe(false);
    expect(isTranslatedPath("/expertise/web-design/")).toBe(true);
  });
});

describe("suggestLang", () => {
  it("prefers the browser language", () => {
    expect(suggestLang({ browserLangs: ["bn-BD", "en"] })).toBe("bn");
    expect(suggestLang({ browserLangs: ["en-US"], country: "BD" })).toBe(null);
  });
  it("falls back to the country", () => {
    expect(suggestLang({ browserLangs: ["fr"], country: "SA" })).toBe("ar");
    expect(suggestLang({ country: "MX" })).toBe("es");
    expect(suggestLang({ country: "IN" })).toBe(null);
    expect(suggestLang({})).toBe(null);
  });
});
