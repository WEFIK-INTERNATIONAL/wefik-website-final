import { SEO, canonical } from "@/lib/seo";
import { SOCIALS, LINKS_HUB } from "@/lib/socials";

export const metadata = {
  title: "Socials — Find WEFIK Everywhere",
  description:
    "All official WEFIK social media handles in one place: Instagram, LinkedIn, X, Facebook, Behance, Medium and Quora. Tap to follow or copy a handle.",
  keywords: [
    "wefik instagram",
    "wefik linkedin",
    "wefik social media",
    "wefik handles",
    "follow wefik",
  ],
  alternates: { canonical: canonical("/socials") },
  openGraph: {
    type: "website",
    url: canonical("/socials"),
    title: `Socials | ${SEO.siteName}`,
    description: "Every official WEFIK social handle in one place.",
    images: [
      {
        url: "/opengraph-image.jpg",
        width: 1200,
        height: 630,
        alt: "WEFIK socials",
      },
    ],
  },
};

export default function SocialsLayout({ children }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${SEO.domain}/socials/#webpage`,
    url: canonical("/socials"),
    name: `Socials | ${SEO.siteName}`,
    isPartOf: { "@id": `${SEO.domain}/#website` },
    mainEntity: {
      "@type": "Organization",
      name: SEO.siteName,
      url: SEO.domain,
      sameAs: [...SOCIALS.map((s) => s.url), LINKS_HUB.url],
    },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SEO.domain },
        {
          "@type": "ListItem",
          position: 2,
          name: "Socials",
          item: canonical("/socials"),
        },
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      {children}
    </>
  );
}
