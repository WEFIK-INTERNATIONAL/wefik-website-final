import { ArrowRight } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import ContactCTA from "@/components/ui/ContactCTA";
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
    <main id="main" className="bg-bg-primary text-text-primary overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <section className="px-5 pt-32 pb-12 md:px-10 md:pt-40 lg:px-16 lg:pt-48">
        <div className="mx-auto max-w-7xl">
          <span className="bg-accent-bright font-accent inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[10px] font-bold tracking-[0.3em] text-black uppercase">
            {SEO_PAGES.length} SEO services
          </span>
          <h1
            className="font-big text-text-primary mt-8 max-w-5xl leading-[0.95] font-black tracking-tight uppercase"
            style={{ fontSize: "clamp(2.8rem, 7.5vw, 7rem)" }}
          >
            SEO services for every industry and platform
          </h1>
          <p className="text-text-muted mt-8 max-w-2xl text-lg leading-relaxed md:text-xl">
            WEFIK is a full-service SEO agency. Whatever your industry, platform
            or goal, from map rankings to AI answers, there&apos;s a dedicated
            SEO service built for it.
          </p>
          {/* Jump links */}
          <nav aria-label="SEO categories" className="mt-10">
            <ul className="flex flex-wrap gap-2">
              {SEO_GROUPS.map((g) => (
                <li key={g.id}>
                  <a
                    href={`#${g.id}`}
                    className="border-border bg-bg-card hover:border-accent/50 text-text-primary inline-flex rounded-full border px-4 py-2 text-sm font-semibold transition-colors"
                  >
                    {g.title}
                    <span className="text-text-subtle ml-2">
                      {seoPagesInGroup(g.id).length}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {SEO_GROUPS.map((g) => (
        <section
          key={g.id}
          id={g.id}
          aria-labelledby={`${g.id}-title`}
          className="scroll-mt-28 px-5 py-12 md:px-10 md:py-16 lg:px-16"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
              <h2
                id={`${g.id}-title`}
                className="font-big text-text-primary leading-none font-black tracking-tight uppercase"
                style={{ fontSize: "clamp(2rem, 4vw, 3.25rem)" }}
              >
                {g.title}
              </h2>
              <p className="text-text-muted max-w-md">{g.blurb}</p>
            </div>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {seoPagesInGroup(g.id).map((p) => (
                <li key={p.slug}>
                  <TransitionLink
                    href={seoPath(p.slug)}
                    className="group border-border bg-bg-card hover:border-accent/50 flex h-full flex-col gap-2 rounded-2xl border p-5 transition-colors"
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="text-text-primary text-lg font-bold">
                        {p.name}
                      </span>
                      <ArrowRight
                        size={16}
                        className="text-accent shrink-0 transition-transform group-hover:translate-x-1"
                      />
                    </span>
                    <span className="text-text-muted text-sm leading-relaxed">
                      {p.title.split(" — ")[1] ?? p.h1}
                    </span>
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <AuditBanner />
      <ContactCTA />
    </main>
  );
}
