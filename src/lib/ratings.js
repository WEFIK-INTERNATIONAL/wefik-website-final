import { AMBITIONBOX } from "./ambitionbox.js";
import { SEO } from "./seo.js";

// WEFIK's public ratings. Only figures the owner has confirmed go here, with
// the month they were checked; update them when the numbers change.
// AmbitionBox serves its own live badge, so no number is typed for it.
// Glassdoor has no WEFIK listing yet, so it shows no rating.

const googleSearch = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `WEFIK ${SEO.address.street}, ${SEO.address.city}`
)}`;

export const RATINGS = {
  google: {
    name: "Google",
    logo: "/brand/ratings/google.svg",
    rating: 4.9,
    count: 37,
    label: "Google reviews",
    url: googleSearch,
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
    label: "Employee reviews",
    status: "Profile coming soon",
  },
};
