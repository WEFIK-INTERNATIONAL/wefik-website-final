import { describe, expect, it } from "vitest";
import {
  extractLinks,
  labelForPath,
  safeHref,
} from "@/components/chatbot/ChatMarkdown";

describe("chat link safety", () => {
  it.each([
    ["/expertise/crm-solutions", "/expertise/crm-solutions"],
    ["https://www.wefik.in/products", "/products"],
    ["mailto:info@wefik.in", "mailto:info@wefik.in"],
    ["tel:+91 9609653522", "tel:+919609653522"],
  ])("allows %s", (input, href) => {
    expect(safeHref(input).href).toBe(href);
  });

  it.each([
    "javascript:alert(1)",
    "data:text/html,x",
    "//evil.example",
    "vbscript:x",
  ])("blocks %s", (input) => {
    expect(safeHref(input)).toBeNull();
  });
});

describe("labels and chips", () => {
  it("names paths readably", () => {
    expect(labelForPath("/expertise/crm-solutions")).toBe("CRM Solutions");
    expect(labelForPath("/free-website-audit")).toBe("Free website audit");
    expect(labelForPath("/products/wefik-hrms")).toBe("Wefik HRMS");
  });

  it("collects site links from a reply, without duplicates", () => {
    const links = extractLinks(
      "See [Website Maintenance](/expertise/website-maintenance) and **/seo**, also /seo and https://www.wefik.in/works and https://google.com"
    );
    expect(links).toEqual([
      { href: "/expertise/website-maintenance", label: "Website Maintenance" },
      { href: "/seo", label: "SEO services" },
      { href: "/works", label: "Our work" },
    ]);
  });
});
