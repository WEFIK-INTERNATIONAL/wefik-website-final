import { AMBITIONBOX } from "./ambitionbox.js";
import { SEO } from "./seo.js";

// WEFIK's public ratings. Only figures the owner has confirmed go here, with
// the month they were checked; update them when the numbers change.
// AmbitionBox serves its own live badge, so no number is typed for it.
// Google's count covers all of WEFIK's Google Business listings combined.

const googleSearch = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `WEFIK ${SEO.address.street}, ${SEO.address.city}`
)}`;

export const RATINGS = {
  google: {
    name: "Google",
    logo: "/brand/ratings/google.svg",
    rating: 4.9,
    count: "1K+",
    label: "Google reviews",
    url: googleSearch,
    checked: "December 2026",
  },
  trustindex: {
    name: "Trustindex",
    logo: "/brand/ratings/trustindex.svg",
    rating: 4.9,
    count: 18,
    label: "verified reviews",
    url: "https://www.trustindex.io/reviews/wefik.in",
    checked: "December 2026",
  },
  ambitionbox: {
    name: "AmbitionBox",
    url: AMBITIONBOX.url,
    badge: AMBITIONBOX.badge,
    label: "Employee ratings",
  },
  glassdoor: {
    name: "Glassdoor",
    logo: "/brand/ratings/glassdoor.svg",
    rating: 4.8,
    label: "Employee rating",
    checked: "December 2026",
  },
};
