import fallback from "../data/wefik-world-catalog.json" with { type: "json" };
import { PRODUCTS } from "./products.js";
import { SEO } from "./seo.js";

// Every WEFIK product, read from WEFIK World's public feed so wefik.in lists
// the same products, status, prices and links as the store. Refreshed at most
// once a day; if WEFIK World can't be reached, the saved copy is used.

export const CATALOG_URL = "https://www.wefik.world/catalog.json";

const valid = (d) => Array.isArray(d?.products) && d.products.length > 0;

export async function getWefikCatalog() {
  try {
    const res = await fetch(CATALOG_URL, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) throw new Error(`catalog ${res.status}`);
    const data = await res.json();
    if (!valid(data)) throw new Error("catalog empty");
    return data;
  } catch {
    return fallback;
  }
}

export const FALLBACK_CATALOG = fallback;

const norm = (n = "") => n.toLowerCase().replace(/[^a-z0-9]/g, "");
const LOCAL = new Map(PRODUCTS.map((p) => [norm(p.name), p]));
const STAGE_ORDER = { live: 0, building: 1, planned: 2 };

export const priceLabel = (p) =>
  p.price === "free"
    ? "Free"
    : p.price === "paid" && p.priceInr
      ? `₹${Number(p.priceInr).toLocaleString("en-IN")}`
      : "Price on request";

const host = (href) => {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

/**
 * Every WEFIK product from the catalog, ready to show: live ones first, with
 * the wefik.in page added where one exists. `primary` is the one clear
 * "Visit" link (the product's own site or download where it has one);
 * `more` holds the rest, WEFIK pages first.
 */
export function buildProductCards(catalog) {
  return [...(catalog?.products ?? [])]
    .sort((x, y) => (STAGE_ORDER[x.stage] ?? 3) - (STAGE_ORDER[y.stage] ?? 3))
    .map((p) => {
      const local = LOCAL.get(norm(p.name));
      const wefikPage = local
        ? { label: "WEFIK page", href: `${SEO.domain}/products/${local.slug}` }
        : null;
      const worldPage = { label: "WEFIK World", href: p.page };
      const official = (p.links ?? []).filter(
        (l) => l.href !== p.page && host(l.href) !== "wefik.world"
      );
      const storeLinks = (p.links ?? []).filter(
        (l) => l.href !== p.page && host(l.href) === "wefik.world"
      );
      const primary = official[0] ??
        (wefikPage && { ...wefikPage, label: "View product" }) ?? {
          ...worldPage,
          label: "View on WEFIK World",
        };
      const more = [wefikPage, worldPage, ...official, ...storeLinks]
        .filter(Boolean)
        .filter((l) => l.href !== primary.href)
        .map((l) => ({ ...l, host: host(l.href) }));
      return {
        name: p.name,
        slug: p.slug,
        live: p.stage === "live",
        status: p.status,
        category: p.category,
        price: priceLabel(p),
        tagline: p.tagline,
        consider: p.audience,
        platforms: (p.platforms ?? []).join(", "),
        important: p.statusNote,
        logo: p.logo,
        href: local ? `/products/${local.slug}` : p.page,
        primary: { ...primary, host: host(primary.href) },
        more,
        links: [primary, ...more],
        local: Boolean(local),
      };
    });
}
