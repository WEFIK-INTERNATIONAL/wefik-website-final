import { SEO, canonical } from "@/lib/seo";
import { alternatesFor } from "@/i18n/metadata";
import { ALL_PLATFORMS } from "@/lib/partners";

export const metadata = {
  title: "About Us — Our Story & Values",
  description:
    "Meet WEFIK, a Kolkata digital agency with 3+ years and 60+ projects in web design, development and branding for clients across India.",
  keywords: [
    "about wefik",
    "digital agency Kolkata",
    "web agency India",
    "Sk Sahinur Islam",
    "Sahinur Islam",
    "wefik team",
    "wefik agency story",
    "wefik brand assets",
    "wefik logo",
  ],
  alternates: alternatesFor("/agency"),
  openGraph: {
    type: "website",
    url: canonical("/agency"),
    title: `About Us | ${SEO.siteName}`,
    description:
      "3+ years. 60+ projects. 40+ happy clients. Meet the Wefik team and learn how we build digital experiences that matter.",
    images: [
      {
        url: "/opengraph-image.jpg",
        width: 1200,
        height: 630,
        alt: `About WEFIK`,
      },
    ],
  },
};

export default function AgencyLayout({ children }) {
  const aboutPageSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${SEO.domain}/agency/#webpage`,
    url: canonical("/agency"),
    name: `About Us | ${SEO.siteName}`,
    description:
      "Wefik is a Kolkata-based digital agency building premium web and brand experiences.",
    isPartOf: { "@id": `${SEO.domain}/#website` },
    about: { "@id": `${SEO.domain}/#organization` },
    // The brand library is the canonical source of our logo, so the about
    // page points at it rather than leaving engines to guess.
    significantLink: canonical("/legal/brand-assets"),
    mainEntity: {
      "@type": "Organization",
      "@id": `${SEO.domain}/#organization`,
      founder: { "@type": "Person", name: SEO.founder.name },
      // Named so a reader of the markup sees the same list as the page.
      knowsAbout: ALL_PLATFORMS.map((p) => p.name),
    },
    hasPart: {
      "@type": "WebPageElement",
      name: "Brand & Asset Library",
      description:
        "Official WEFIK logos, wordmark, 3D mark, banners, colour codes and usage rules, free to download.",
      url: canonical("/legal/brand-assets"),
    },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SEO.domain },
        {
          "@type": "ListItem",
          position: 2,
          name: "Agency",
          item: canonical("/agency"),
        },
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutPageSchema) }}
      />
      {children}
    </>
  );
}
