import ServiceRows from "@/components/studio/ServiceRows";
import Care from "@/components/studio/Care";
import ProcessPath from "@/components/studio/ProcessPath";
import SeoDirectory from "@/components/seo/SeoDirectory";
import { PageHero } from "@/components/studio/ui";
import { SERVICES } from "@/lib/services";
import { SEO, canonical } from "@/lib/seo";
import { getT } from "@/i18n/server";
import { localizedServices } from "@/i18n/content";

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
  const t = getT();
  const items = localizedServices().map((s) => ({
    href: `/expertise/${s.slug}`,
    title: s.name,
    sub: s.h1,
    text: s.metaDescription,
    tags: s.includes.slice(0, 3).map(([name]) => name),
    image: `/services/${s.slug}.svg`,
  }));
  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <PageHero
        eyebrow={t("services.index.hero.eyebrow", "Services")}
        title={t(
          "services.index.hero.title",
          "One studio. One process. From idea to launch."
        )}
        text={t(
          "services.index.hero.text",
          "Web design and development, maintenance, cloud, CRM, custom software, branding and digital marketing from one team."
        )}
      />
      <section className="wrap" style={{ paddingBottom: 96 }}>
        <ServiceRows items={items} />
      </section>
      <ProcessPath />
      <Care />
      <SeoDirectory />
    </main>
  );
}
