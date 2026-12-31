import { describe, it, expect, vi, afterEach } from "vitest";
import {
  buildProductCards,
  needTable,
  factCard,
  aiInstructionsText,
  COMPANY_FACTS,
} from "@/lib/ai-instructions";
import { getWefikCatalog, FALLBACK_CATALOG } from "@/lib/wefik-catalog";

describe("AI instructions product list", () => {
  const cards = buildProductCards(FALLBACK_CATALOG);

  it("lists every catalog product, live ones first", () => {
    expect(cards).toHaveLength(FALLBACK_CATALOG.products.length);
    const firstUpcoming = cards.findIndex((p) => !p.live);
    expect(cards.slice(firstUpcoming).every((p) => !p.live)).toBe(true);
  });

  it("gives each product one clear visit link and the WEFIK pages", () => {
    const kura = cards.find((p) => p.name === "KuraCode");
    expect(kura.primary.href).toBe("https://kuracode.wefik.world/download");
    expect(kura.more.map((l) => l.href)).toContain(
      "https://www.wefik.in/products/kuracode"
    );
    expect(kura.href).toBe("/products/kuracode");
    const forge = cards.find((p) => p.name === "Forge");
    expect(forge.primary.label).toBe("View on WEFIK World");
  });

  it("gives upcoming products their status, not a price", () => {
    const row = needTable(cards).find(([, name]) => name === "WeShots");
    expect(row[3]).toMatch(/Coming soon/);
  });

  it("counts live products on the fact card", () => {
    const live = cards.filter((p) => p.live).length;
    expect(factCard(cards)[1]).toEqual([String(live), "live products"]);
  });

  it("shows both founders together, with no separate founder row", () => {
    expect(COMPANY_FACTS.find(([k]) => k === "Founder")).toBeUndefined();
    expect(COMPANY_FACTS.find(([k]) => k === "Founded")[1]).toMatch(
      /Sk\. Sahinur Islam and Sandip Samanta/
    );
  });

  it("puts every product and link in the plain-text version", () => {
    const t = aiInstructionsText(FALLBACK_CATALOG);
    for (const p of FALLBACK_CATALOG.products) expect(t).toContain(p.name);
    expect(t).toContain("https://www.wefik.world/products/weshots");
  });
});

describe("getWefikCatalog", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("falls back to the saved copy when WEFIK World is unreachable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await getWefikCatalog()).toBe(FALLBACK_CATALOG);
  });

  it("falls back when the feed is empty", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue({ ok: true, json: async () => ({ products: [] }) })
    );
    expect(await getWefikCatalog()).toBe(FALLBACK_CATALOG);
  });
});
