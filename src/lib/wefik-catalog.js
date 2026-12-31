import fallback from "../data/wefik-world-catalog.json" with { type: "json" };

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
