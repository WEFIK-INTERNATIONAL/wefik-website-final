import { PRODUCTS } from "../products.js";

/** Everything a security report can be about, in the order the form shows it. */
export const AFFECTED_ASSETS = [
  { value: "website", label: "WEFIK website (wefik.in)" },
  { value: "portal", label: "WEFIK staff portal (portal.wefik.in)" },
  ...PRODUCTS.map((p) => ({ value: p.slug, label: p.name })),
  { value: "client-site", label: "A website WEFIK built for a client" },
  { value: "other", label: "Something else run by WEFIK" },
];

export const isKnownAsset = (v) => AFFECTED_ASSETS.some((a) => a.value === v);
