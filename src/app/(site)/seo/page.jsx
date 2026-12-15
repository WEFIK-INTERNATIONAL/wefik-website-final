import { ArrowRight } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import AuditBanner from "@/components/ui/AuditBanner";
import {
  SEO_GROUPS,
  SEO_HUB_PATH,
  SEO_PAGES,
  seoPagesInGroup,
  seoPath,
} from "@/lib/seo-pages";
import { SEO, canonical } from "@/lib/seo";

const URL = canonical(SEO_HUB_PATH);
const DESCRIPTION =
  "Explore WEFIK's SEO services: industry SEO for dental, legal, healthcare, HVAC and more, plus local, technical, AI, e-commerce and platform-specific SEO.";

export const metadata = {
  title: { absolute: "SEO Services — Industry & Specialized SEO | WEFIK" },
  description: DESCRIPTION,
  keywords: [
    "SEO services",
    "SEO agency",
    "industry SEO",
    "local SEO",
    "technical SEO",
    "AI SEO",
    "SEO company India",
  ],
  alternates: { canonical: URL },
  openGraph: {
    type: "website",
    url: URL,
    title: `SEO Services | ${SEO.siteName}`,
    description: DESCRIPTION,
    images: [
      {
        url: SEO.ogImage.url,
        width: 1200,
        height: 630,
        alt: "WEFIK SEO Services",
      },
    ],
  },
};

const schema = [
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${URL}/#webpage`,
    url: URL,
    name: `SEO Services | ${SEO.siteName}`,
    description: DESCRIPTION,
    isPartOf: { "@id": `${SEO.domain}/#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: SEO_PAGES.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: canonical(seoPath(p.slug)),
        name: p.name,
      })),
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SEO.domain },
      { "@type": "ListItem", position: 2, name: "SEO Services", item: URL },
    ],
  },
];

export default function SeoHubPage() {
  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <header className="wrap page-hero">
        <p className="eyebrow">{SEO_PAGES.length} SEO services</p>
        <h1>
          SEO services for every{" "}
          <span className="prod-accent">industry and platform.</span>
        </h1>
        <p className="lead">
          WEFIK is a full-service SEO agency. Whatever your industry, platform
          or goal, from map rankings to AI answers, there&apos;s a dedicated SEO
          service built for it.
        </p>
        <nav aria-label="SEO categories">
          <ul className="cr-facts">
            {SEO_GROUPS.map((g) => (
              <li key={g.id}>
                <a href={`#${g.id}`}>
                  {g.title} <b>{seoPagesInGroup(g.id).length}</b>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {SEO_GROUPS.map((g) => (
        <section
          key={g.id}
          id={g.id}
          aria-labelledby={`${g.id}-title`}
          className="wrap sh-sec scroll-mt-28"
        >
          <div className="sh-head">
            <h2 id={`${g.id}-title`}>{g.title}</h2>
            <p>{g.blurb}</p>
          </div>
          <ul className="sh-grid">
            {seoPagesInGroup(g.id).map((p) => (
              <li key={p.slug}>
                <TransitionLink href={seoPath(p.slug)} className="sh-card">
                  <span className="sh-name">{p.name}</span>
                  <span className="sh-desc">
                    {p.title.split(" — ")[1] ?? p.h1}
                  </span>
                  <span className="pc-go" aria-hidden="true">
                    <ArrowRight size={16} />
                  </span>
                </TransitionLink>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <AuditBanner />
    </main>
  );
}
