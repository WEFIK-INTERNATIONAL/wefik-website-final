import ExpertiseClient from "@/components/expertise/ExpertiseClient";
import { SERVICES } from "@/lib/services";
import { SEO, canonical } from "@/lib/seo";

const schema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${SEO.domain}/expertise/#webpage`,
  url: canonical("/expertise"),
  name: `Our Services | ${SEO.siteName}`,
  description:
    "End-to-end digital services from WEFIK, a web design, development and digital marketing agency in Kolkata.",
  isPartOf: { "@id": `${SEO.domain}/#website` },
  breadcrumb: {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SEO.domain },
      {
        "@type": "ListItem",
        position: 2,
        name: "Expertise",
        item: canonical("/expertise"),
      },
    ],
  },
  mainEntity: {
    "@type": "ItemList",
    itemListElement: SERVICES.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: s.name,
      url: canonical(`/expertise/${s.slug}`),
    })),
  },
};

export default function ExpertisePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <ExpertiseClient />
    </>
  );
}
