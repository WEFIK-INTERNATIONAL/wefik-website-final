import { ArrowRight } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import { PageHero } from "@/components/studio/ui";
import { SEO, canonical } from "@/lib/seo";
import { getT } from "@/i18n/server";

// Directory page for a section: hero, then grouped cards in the same style
// as the SEO directory. groups: [{ title, items: [{ name, href, text }] }]
export default function LandingHub({
  section,
  eyebrow,
  title,
  text,
  groups,
  footer,
}) {
  const t = getT();
  const items = groups.flatMap((g) => g.items);
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${canonical(`/${section}`)}/#webpage`,
    url: canonical(`/${section}`),
    name: `${eyebrow} | ${SEO.siteName}`,
    description: text,
    isPartOf: { "@id": `${SEO.domain}/#website` },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SEO.domain },
        {
          "@type": "ListItem",
          position: 2,
          name: eyebrow,
          item: canonical(`/${section}`),
        },
      ],
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((it, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: it.name,
        url: canonical(it.href),
      })),
    },
  };
  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <PageHero eyebrow={eyebrow} title={title} text={text} />
      <section className="wrap" style={{ paddingBottom: 96 }}>
        {groups.map((g) => (
          <div key={g.title} className="mb-12">
            {g.title && <p className="eyebrow mb-5">{g.title}</p>}
            <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {g.items.map((it) => (
                <li key={it.href}>
                  <TransitionLink
                    href={it.href}
                    className="tile flex h-full flex-col gap-2"
                  >
                    <h2 className="text-xl">{it.name}</h2>
                    {it.text && <p>{it.text}</p>}
                    <span className="more mt-auto">
                      {t("landing.explore", "Explore")}{" "}
                      <ArrowRight size={14} aria-hidden="true" />
                    </span>
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {footer}
      </section>
    </main>
  );
}
