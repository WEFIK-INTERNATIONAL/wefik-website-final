import { describe, expect, it } from "vitest";
import { buildLlmsFull } from "@/lib/llms";
import { PRODUCTS } from "@/lib/products";
import { SERVICES } from "@/lib/services";
import { CLIENT_WORKS } from "@/lib/client-works";

describe("llms-full.txt", () => {
  const text = buildLlmsFull({
    products: PRODUCTS,
    services: SERVICES,
    works: CLIENT_WORKS,
  });

  it("names every product, service and case study with its page", () => {
    for (const p of PRODUCTS) expect(text).toContain(`/products/${p.slug}`);
    for (const s of SERVICES) expect(text).toContain(`/expertise/${s.slug}`);
    for (const w of CLIENT_WORKS)
      expect(text).toContain(`/works/${w.slug.current}`);
  });

  it("has the contact facts and no missing values", () => {
    expect(text).toContain("info@wefik.in");
    expect(text).toContain("Kolkata");
    expect(text).not.toMatch(/undefined|null|\[object Object\]/);
  });

  it("presents WEFIK World and keeps Sleek as not released", () => {
    expect(text).toContain("https://www.wefik.world/");
    expect(text).toMatch(/Coming soon: Sleek[^\n]*Not released yet/);
    expect(text).toContain("WEFIK INTERNATIONAL LTD");
  });

  it("works with no case studies", () => {
    expect(() =>
      buildLlmsFull({ products: PRODUCTS, services: SERVICES, works: null })
    ).not.toThrow();
  });
});
