// Location pages (/locations/[slug]): countries where WEFIK has delivered
// client work. WEFIK's only offices are in Kolkata; these pages describe
// remote work for clients there and never imply a local office.

export const LOCATIONS = [
  {
    slug: "united-kingdom",
    name: "United Kingdom",
    metaTitle: "Web Design & Development for UK Businesses",
    metaDescription:
      "WEFIK has designed and built websites for UK businesses including Market Dojo, Nelson Park and TrentFash. Web design, development and WordPress for UK clients, from Kolkata.",
    h1: "Web design and development for UK businesses",
    intro: [
      "WEFIK has built websites for UK companies in software, property and fashion: Market Dojo, an eSourcing and procurement software company; Nelson Park, an industrial estate in Cramlington managed by Northern Trust; and TrentFash, an Afrocentric clothing brand.",
      "We work from Kolkata, India. India is four and a half to five and a half hours ahead of the UK, so your morning overlaps our afternoon: questions asked before lunch in London are often answered the same day, and work continues while you sleep.",
    ],
    works: ["market-dojo", "nelson-park", "trentfash"],
    services: [
      "web-design",
      "web-development",
      "wordpress-development",
      "shopify-development",
    ],
    industries: [
      "saas-and-technology",
      "property-and-construction",
      "fashion-and-clothing",
    ],
    faqs: [
      [
        "Do you have an office in the UK?",
        "No. WEFIK's offices are in Kolkata, India. We work with UK clients remotely, by video call, email and shared project tools.",
      ],
      [
        "Which UK businesses have you worked with?",
        "Market Dojo (procurement software), Nelson Park industrial estate in Cramlington, and TrentFash (fashion). Their case studies are on our works page.",
      ],
      [
        "When can we talk?",
        "UK mornings and early afternoons overlap with our working day, which suits regular calls.",
      ],
    ],
  },
  {
    slug: "united-states",
    name: "United States",
    metaTitle: "Website Design & Development for US Businesses",
    metaDescription:
      "WEFIK has designed and built websites for US clients including Bollywood Bites in Los Angeles and Yard Runners. Web design and development for US businesses, from Kolkata.",
    h1: "Website design and development for US businesses",
    intro: [
      "WEFIK's US work includes the full redesign of Bollywood Bites, an Indian restaurant in Westwood, Los Angeles, with its catering and food trucks, and Yard Runners, a campaign website celebrating the legacy of Historically Black Colleges and Universities.",
      "We work from Kolkata, India, nine and a half to twelve and a half hours ahead of US time zones. US mornings overlap with our evening for calls, and much of the work happens overnight for you.",
    ],
    works: ["bollywood-bites", "yard-runners"],
    services: ["web-design", "web-development", "wordpress-development"],
    industries: ["restaurants-and-food", "saas-and-technology"],
    faqs: [
      [
        "Do you have an office in the US?",
        "No. WEFIK is based in Kolkata, India, and works with US clients remotely.",
      ],
      [
        "Which US projects have you done?",
        "Bollywood Bites, a Los Angeles restaurant, and Yard Runners, an HBCU culture platform. Both case studies are on our works page.",
      ],
      [
        "How do we schedule calls?",
        "We plan calls for US mornings, which fall in our evening.",
      ],
    ],
  },
];

// Every country WEFIK has delivered client work in, for the hub page.
export const CLIENT_COUNTRIES = [
  [
    "India",
    [
      "loop-stock-wear",
      "storyfinder",
      "gnit-guru-nanak-institute-of-technology",
    ],
  ],
  ["United Kingdom", ["market-dojo", "nelson-park", "trentfash"]],
  ["United States", ["bollywood-bites", "yard-runners"]],
  ["Canada", ["funnel-pixels"]],
  ["Malaysia", ["r-jayabalan-legal-services"]],
  ["Austria", ["retrosan"]],
];

export const getLocation = (slug) => LOCATIONS.find((l) => l.slug === slug);
