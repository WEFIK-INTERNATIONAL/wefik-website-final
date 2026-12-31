export const SEO = {
  siteName: "WEFIK",
  legalName: "WEFIK INTERNATIONAL LTD",
  // Other names people search for, so search engines tie them to one company.
  alternateNames: ["Wefik India", "Wefik International", "WEFIK Kolkata"],
  // Official profiles beyond the social links, for structured data sameAs.
  profiles: [
    "https://www.crunchbase.com/organization/wefik",
    "https://www.wefik.world/",
    "https://www.ambitionbox.com/overview/wefik-overview",
    "https://www.trustindex.io/reviews/wefik.in",
  ],
  tagline: "Real Life Genie of Your Idea",
  domain: "https://www.wefik.in",
  locale: "en_IN",
  language: "en",

  description:
    "Wefik is a Kolkata-based digital agency that builds premium websites, brands, and digital experiences for startups and businesses across India.",
  shortDescription:
    "Kolkata's digital agency for web design, web development, UI/UX, branding & digital marketing.",

  // Main office; the full list of offices is SEO.offices below.
  address: {
    street: "111 A, Dr. G.S. Bose Road",
    postalCode: "700039",
    city: "Kolkata",
    state: "West Bengal",
    country: "India",
    countryCode: "IN",
  },

  offices: [
    {
      label: "Office",
      street: "111 A, Dr. G.S. Bose Road",
      city: "Kolkata",
      state: "West Bengal",
      postalCode: "700039",
    },
    {
      label: "Branch Office",
      street: "Krishnapur, Kestopur",
      city: "Kolkata",
      state: "West Bengal",
      postalCode: "700102",
    },
  ],

  contact: {
    email: "info@wefik.in",
    careerEmail: "career@wefik.in",
    phone: "+919609653522",
    phoneDisplay: "+91 9609653522",
  },

  founder: {
    name: "Sk. Sahinur Islam",
  },

  services: [
    "Web Design",
    "Web Development",
    "UI/UX Design",
    "Branding",
    "Digital Marketing",
    "Shopify Development",
    "WordPress Development",
  ],

  keywords: [
    "digital agency Kolkata",
    "web design agency Kolkata",
    "web development company Kolkata",
    "UI UX design agency India",
    "branding agency Kolkata",
    "Shopify development India",
    "WordPress development India",
    "digital marketing agency Kolkata",
    "web design agency India",
    "creative agency India",
    "affordable website maintenance India",
    "website maintenance company Kolkata",
    "cloud server setup and migration",
    "CRM development company India",
    "custom software development Kolkata",
    "wefik",
    "wefik.in",
  ],

  social: {
    instagram: "https://www.instagram.com/wefik.in/",
    twitter: "https://x.com/wefikindia",
    linkedin: "https://www.linkedin.com/company/wefik/",
    facebook: "https://www.facebook.com/wefikinternational/",
    behance: "https://www.behance.net/wefik",
    medium: "https://wefikindia.medium.com/",
    quora: "https://www.quora.com/profile/WEFIK",
    twitterHandle: "@wefikindia",
  },

  ogImage: {
    url: "/opengraph-image.jpg",
    width: 1200,
    height: 630,
    alt: "WEFIK — Real Life Genie of Your Idea",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export function canonical(path = "") {
  return `${SEO.domain}${path}`;
}

export function seoTitle(pageTitle) {
  return `${pageTitle} | ${SEO.siteName}`;
}

export function officeLine(o) {
  return `${o.street}, ${o.city}, ${o.state} ${o.postalCode}`;
}

export function officeMapUrl(o) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${o.street}, ${o.city} ${o.postalCode}`
  )}`;
}

export function postalAddress(o) {
  return {
    "@type": "PostalAddress",
    streetAddress: o.street,
    addressLocality: o.city,
    addressRegion: o.state,
    postalCode: o.postalCode,
    addressCountry: "IN",
  };
}
