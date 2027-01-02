import { Check, ArrowRight } from "lucide-react";
import Mark from "@/components/studio/Mark";
import TransitionLink from "@/components/ui/TransitionLink";
import Faq from "@/components/studio/Faq";
import { Cta } from "@/components/studio/ui";
import { getSeoPage, seoPath } from "@/lib/seo-pages";
import { SEO, canonical } from "@/lib/seo";
import { getT } from "@/i18n/server";
import { m } from "@/i18n/t";
import {
  getLocalizedService as getService,
  getLocalizedProduct as getProduct,
  getLocalizedLanding,
} from "@/i18n/content";

const getIndustry = (slug) => getLocalizedLanding("industries", slug);
const getSolution = (slug) => getLocalizedLanding("solutions", slug);

// One template for /industries, /solutions and /locations pages, built from
// the same blocks and classes as the service pages so all of them match.
export const SECTIONS = {
  industries: {
    label: "Industries",
    back: m("landing.industries.back", "All industries"),
  },
  solutions: {
    label: "Solutions",
    back: m("landing.solutions.back", "All solutions"),
  },
  locations: {
    label: "Clients worldwide",
    back: m("landing.locations.back", "All countries"),
  },
};

const firstSentence = (t = "") =>
  t
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=\.)\s/)[0];

export function landingMetadata(section, page) {
  const url = canonical(`/${section}/${page.slug}`);
  const title = `${page.metaTitle} | ${SEO.siteName}`;
  return {
    title: { absolute: title },
    description: page.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title,
      description: page.metaDescription,
      images: [
        { url: SEO.ogImage.url, width: 1200, height: 630, alt: page.h1 },
      ],
    },
  };
}

export default function LandingPage({ section, page, works = [] }) {
  const t = getT();
  const meta = SECTIONS[section];
  const url = canonical(`/${section}/${page.slug}`);
  const proof = page.works
    .map((slug) => works.find((w) => w.slug?.current === slug))
    .filter(Boolean);
  const products = (page.products ?? []).map(getProduct).filter(Boolean);
  const glance = page.builds ?? page.services.map((s) => [getService(s)?.name]);

  const related = [
    ...page.services
      .map(getService)
      .filter(Boolean)
      .map((s) => [s.name, `/expertise/${s.slug}`]),
    ...(page.solutions ?? [])
      .map(getSolution)
      .filter(Boolean)
      .map((s) => [s.name, `/solutions/${s.slug}`]),
    ...(page.industries ?? [])
      .map(getIndustry)
      .filter(Boolean)
      .map((i) => [i.name, `/industries/${i.slug}`]),
    ...(page.seo ?? [])
      .map(getSeoPage)
      .filter(Boolean)
      .map((p) => [p.name, seoPath(p.slug)]),
  ];

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${url}/#service`,
      name: page.h1,
      description: page.metaDescription,
      url,
      provider: { "@id": `${SEO.domain}/#organization` },
      areaServed:
        section === "locations"
          ? { "@type": "Country", name: page.name }
          : { "@type": "Country", name: "India" },
      ...(section === "industries" && {
        audience: {
          "@type": "BusinessAudience",
          audienceType: page.audience.join(", "),
        },
      }),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faqs.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SEO.domain },
        {
          "@type": "ListItem",
          position: 2,
          name: meta.label,
          item: canonical(`/${section}`),
        },
        { "@type": "ListItem", position: 3, name: page.name, item: url },
      ],
    },
  ];

  return (
    <main
      id="main"
      className="bg-bg-primary text-text-primary overflow-x-hidden"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <header className="wrap page-hero ex-hero">
        <div className="ex-copy">
          <nav aria-label="Breadcrumb" className="mb-4">
            <TransitionLink href={`/${section}`} className="more">
              <span className="rtl-flip">←</span>{" "}
              {t(meta.back.key, meta.back.en)}
            </TransitionLink>
          </nav>
          <p className="eyebrow">{page.name}</p>
          <h1>{page.h1}</h1>
          <p className="lead">{page.intro[0]}</p>
          <div className="cta-row">
            <Cta />
            <TransitionLink href="/contact" className="more">
              {t("landing.consult", "Get a free consultation")}
            </TransitionLink>
          </div>
        </div>

        <aside
          className="ex-card"
          aria-label={t("landing.glance", "{name} at a glance", {
            name: page.name,
          })}
        >
          <span className="ct-glow" aria-hidden="true" />
          <Mark size={44} className="ex-mark" />
          <p className="ex-kicker">
            {section === "locations"
              ? t("landing.whatWeDo", "What we do")
              : t("landing.whatWeBuild", "What we build")}
          </p>
          <ul className="ex-list">
            {glance.slice(0, 5).map(([title], i) => (
              <li key={title}>
                <b>{String(i + 1).padStart(2, "0")}</b>
                <span>{title}</span>
              </li>
            ))}
          </ul>
          <p className="ex-foot">
            <span className="bc-dot" aria-hidden="true" />
            {t("landing.reply", "We reply within 24 hours")}
          </p>
        </aside>
      </header>

      <section className="wrap sec !pb-12">
        <p className="eyebrow">
          {page.challenges
            ? t("landing.challenge.eyebrow", "The challenge")
            : t("landing.howWeWork.eyebrow", "How we work")}
        </p>
        <h2 className="mt-4 mb-5">
          {page.challenges
            ? t("landing.challenge.title", "What gets in the way.")
            : t("landing.howWeWork.title", "Working with WEFIK from afar.")}
        </h2>
        <p className="lead max-w-2xl">{page.intro[1]}</p>
        {page.challenges && (
          <ul className="mt-10 grid gap-3 md:grid-cols-2">
            {page.challenges.map(([title, text]) => (
              <li key={title} className="tile">
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {page.builds && (
        <section className="panel on-dark">
          <div className="wrap">
            <p className="eyebrow">
              {t("landing.whatWeBuild", "What we build")}
            </p>
            <h2>{t("landing.helps.title", "How WEFIK helps")}</h2>
            <ul className="tiles">
              {page.builds.map(([title, text], i) => (
                <li key={title} className="tile rv">
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {(proof.length > 0 || products.length > 0) && (
        <section className="wrap sec !pb-0">
          <p className="eyebrow">{t("landing.proof.eyebrow", "Proof")}</p>
          <h2 className="mt-4 mb-8">
            {proof.length
              ? t("landing.proof.works", "Work we have delivered.")
              : t("landing.proof.products", "Built and run by WEFIK.")}
          </h2>
          <ul className="grid gap-3 md:grid-cols-3">
            {proof.map((w) => (
              <li key={w.slug.current}>
                <TransitionLink
                  href={`/works/${w.slug.current}`}
                  className="tile flex h-full flex-col gap-2"
                >
                  <span className="eyebrow">
                    {w.category?.title ??
                      t("landing.proof.caseStudy", "Case study")}
                  </span>
                  <h3>{w.title}</h3>
                  <p>
                    {firstSentence(
                      typeof w.description === "string" ? w.description : ""
                    )}
                  </p>
                  <span className="more mt-auto">
                    {t("landing.proof.read", "Read the case study")}{" "}
                    <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </TransitionLink>
              </li>
            ))}
            {products.map((p) => (
              <li key={p.slug}>
                <TransitionLink
                  href={`/products/${p.slug}`}
                  className="tile flex h-full flex-col gap-2"
                >
                  <span className="eyebrow">
                    {t("landing.proof.product", "WEFIK product")}
                  </span>
                  <h3>{p.name}</h3>
                  <p>{p.tagline}</p>
                  <span className="more mt-auto">
                    {t("landing.proof.see", "See {name}", { name: p.name })}{" "}
                    <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </TransitionLink>
              </li>
            ))}
          </ul>
        </section>
      )}

      {page.audience && (
        <section className="wrap sec !pt-16 !pb-0">
          <p className="eyebrow">
            {t("landing.audience.eyebrow", "Who it's for")}
          </p>
          <h2 className="mt-4 mb-8">
            {t("landing.audience.title", "Is this you?")}
          </h2>
          <ul className="grid gap-3 md:grid-cols-3">
            {page.audience.map((a) => (
              <li key={a} className="tile flex gap-3">
                <Check size={18} className="text-accent shrink-0" />
                {a}
              </li>
            ))}
          </ul>
        </section>
      )}

      <Faq
        items={page.faqs}
        title={t("landing.faq.title", "Common questions.")}
      />

      {related.length > 0 && (
        <section className="panel on-dark">
          <div className="wrap">
            <p className="eyebrow">{t("landing.related.eyebrow", "Related")}</p>
            <h2>{t("landing.related.title", "Explore more.")}</h2>
            <div className="chips">
              {related.map(([name, href]) => (
                <TransitionLink key={href} href={href}>
                  {name}
                </TransitionLink>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
