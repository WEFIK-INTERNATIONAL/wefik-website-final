import {
  siCloudflare,
  siGoogleadsense,
  siGoogleads,
  siGoogleanalytics,
  siMeta,
  siRazorpay,
  siSanity,
  siShopify,
  siSupabase,
  siVercel,
  siWordpress,
} from "simple-icons";

// The platforms we build on and run for clients. The heading says "work with"
// on purpose: Google Partner and Meta Business Partner are programs with their
// own issued badges, and a claim of partnership may only be made with the badge
// that program gives you. Set `badge` on an entry once we hold one, and swap in
// the artwork they supply — do not re-letter it ourselves.
export const PARTNER_NOTE =
  "All product names, logos and brands are the property of their respective owners and are used here to say which platforms we work on. Their use does not imply any endorsement or affiliation.";

export const PARTNER_GROUPS = [
  {
    id: "advertising",
    title: "Advertising and measurement",
    platforms: [
      {
        name: "Google Ads",
        icon: siGoogleads,
        role: "Search, display and shopping campaigns",
      },
      {
        name: "Google AdSense",
        icon: siGoogleadsense,
        role: "Ad placement and monetisation for publisher sites",
      },
      {
        name: "Meta",
        icon: siMeta,
        role: "Facebook and Instagram campaigns",
      },
      {
        name: "Google Analytics",
        icon: siGoogleanalytics,
        role: "Tracking, events and reporting",
      },
    ],
  },
  {
    id: "commerce",
    title: "Commerce and content",
    platforms: [
      {
        name: "Shopify",
        icon: siShopify,
        role: "Store builds, themes and apps",
      },
      {
        name: "WordPress",
        icon: siWordpress,
        role: "Sites, custom themes and maintenance",
      },
      {
        name: "Razorpay",
        icon: siRazorpay,
        role: "Payments and subscriptions in India",
      },
      {
        name: "Sanity",
        icon: siSanity,
        role: "Headless content for the sites we build",
      },
    ],
  },
  {
    id: "platform",
    title: "Hosting, data and reviews",
    platforms: [
      {
        name: "Cloudflare",
        icon: siCloudflare,
        role: "DNS, CDN and protection",
      },
      {
        name: "Vercel",
        icon: siVercel,
        role: "Deployment and edge hosting",
      },
      {
        name: "Supabase",
        icon: siSupabase,
        role: "Databases, auth and storage",
      },
      {
        // No mark in simple-icons, and their badge is issued per account:
        // the name alone is the safe way to show it.
        name: "Trustindex",
        icon: null,
        role: "Verified client reviews",
      },
    ],
  },
];

export const ALL_PLATFORMS = PARTNER_GROUPS.flatMap((g) => g.platforms);
