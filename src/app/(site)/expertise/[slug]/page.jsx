import { notFound } from "next/navigation";
import { alternatesFor } from "@/i18n/metadata";
import { Check } from "lucide-react";
import Mark from "@/components/studio/Mark";
import TransitionLink from "@/components/ui/TransitionLink";
import Faq from "@/components/studio/Faq";
import { Cta } from "@/components/studio/ui";
import { SERVICES, getService } from "@/lib/services";
import { SEO, canonical } from "@/lib/seo";
import { getSeoPage, seoPath } from "@/lib/seo-pages";
import { INDUSTRIES } from "@/lib/landing/industries";
import { getT } from "@/i18n/server";
import { getLocalizedService } from "@/i18n/content";
import { SOLUTIONS } from "@/lib/landing/solutions";

// SEO pages most relevant to each service, linked from the service page.
const SEO_LINKS = {
  "web-design": ["seo-services", "local-seo", "technical-seo"],
  "web-development": ["technical-seo", "nextjs-seo", "react-seo"],
  "web-app-development": ["nextjs-seo", "react-seo", "vuejs-seo"],
  "ui-ux-design": ["content-seo", "technical-seo", "seo-services"],
  branding: ["local-seo", "ai-rankings", "content-seo"],
  "digital-marketing": [
    "seo-services",
    "local-seo",
    "ai-rankings",
    "content-seo",
  ],
  "shopify-development": ["shopify-seo", "ecommerce-seo"],
  "wordpress-development": ["wordpress-seo", "woocommerce-seo"],
  "website-maintenance": [
    "technical-seo",
    "one-time-seo-package",
    "wordpress-seo",
  ],
  "crm-solutions": ["local-seo", "paid-seo-management"],
  "custom-software": ["technical-seo", "nextjs-seo"],
  "webmcp-development": ["ai-rankings", "technical-seo"],
  "cloud-server-solutions": ["technical-seo", "enterprise-seo"],
  "digital-transformation": ["enterprise-seo", "ai-rankings"],
};

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  const url = canonical(`/expertise/${slug}`);
  return {
    title: { absolute: `${service.metaTitle} | ${SEO.siteName}` },
    description: service.metaDescription,
    alternates: alternatesFor(`/expertise/${slug}`),
    openGraph: {
      type: "website",
      url,
      title: `${service.metaTitle} | ${SEO.siteName}`,
      description: service.metaDescription,
      images: [
        { url: SEO.ogImage.url, width: 1200, height: 630, alt: service.h1 },
      ],
    },
  };
}

export default async function ServicePage({ params }) {
  const { slug } = await params;
  // English data feeds the structured data; the page shows the localized copy.
  const en = getService(slug);
  if (!en) notFound();
  const service = getLocalizedService(slug);
  const t = getT();

  const url = canonical(`/expertise/${slug}`);
  const related = service.related
    .map((r) => getLocalizedService(r))
    .filter(Boolean);
  const seoLinks = (SEO_LINKS[slug] ?? []).map(getSeoPage).filter(Boolean);
  // A few industries and solutions built with this service (kept short).
  const usedBy = [
    ...INDUSTRIES.filter((i) => i.services.includes(slug))
      .slice(0, 3)
      .map((i) => [i.name, `/industries/${i.slug}`]),
    ...SOLUTIONS.filter((x) => x.services.includes(slug))
      .slice(0, 2)
      .map((x) => [x.name, `/solutions/${x.slug}`]),
  ];

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${url}/#service`,
      name: en.name,
      serviceType: en.name,
      description: en.metaDescription,
      url,
      provider: { "@id": `${SEO.domain}/#organization` },
      areaServed: [
        { "@type": "City", name: "Kolkata" },
        { "@type": "Country", name: "India" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: en.name,
        itemListElement: en.includes.map(([name, description]) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name, description },
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      // The questions as the visitor reads them on this page, in its language.
      mainEntity: service.faqs.map(([q, a]) => ({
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
          name: "Expertise",
          item: canonical("/expertise"),
        },
        { "@type": "ListItem", position: 3, name: en.name, item: url },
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
            <TransitionLink href="/expertise" className="more">
              {t("services.page.back", "← All services")}
            </TransitionLink>
          </nav>
          <p className="eyebrow">{service.name}</p>
          <h1>{service.h1}</h1>
          <p className="lead">{service.intro[0]}</p>
          <div className="cta-row">
            <Cta />
            <TransitionLink href="/contact" className="more">
              {t("services.page.consult", "Get a free consultation")}
            </TransitionLink>
          </div>
        </div>

        <aside
          className="ex-card"
          aria-label={t("services.page.glance", "{name} at a glance", {
            name: service.name,
          })}
        >
          <span className="ct-glow" aria-hidden="true" />
          <Mark size={44} className="ex-mark" />
          <p className="ex-kicker">
            {t("services.page.kicker", "What you get")}
          </p>
          <ul className="ex-list">
            {service.includes.slice(0, 5).map(([title], i) => (
              <li key={title}>
                <b>{String(i + 1).padStart(2, "0")}</b>
                <span>{title}</span>
              </li>
            ))}
          </ul>
          <p className="ex-foot">
            <span className="bc-dot" aria-hidden="true" />
            {t("services.page.reply", "We reply within 24 hours")}
          </p>
        </aside>
      </header>

      <section className="wrap sec !pb-12">
        <p className="eyebrow">
          {t("services.page.why.eyebrow", "Why it matters")}
        </p>
        <h2 className="mt-4 mb-5">
          {t("services.page.why.title", "How we work on it.")}
        </h2>
        <p className="lead max-w-2xl">{service.intro.slice(1).join(" ")}</p>
      </section>

      <section className="panel on-dark">
        <div className="wrap">
          <p className="eyebrow">
            {t("services.page.included.eyebrow", "What's included")}
          </p>
          <h2>
            {t("services.page.included.title", "Our {name} services", {
              name: service.name,
            })}
          </h2>
          <ul className="tiles">
            {service.includes.map(([title, text], i) => (
              <li key={title} className="tile rv">
                <b>{String(i + 1).padStart(2, "0")}</b>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap sec !pt-16 !pb-0">
        <p className="eyebrow">
          {t("services.page.audience.eyebrow", "Who it's for")}
        </p>
        <h2 className="mt-4 mb-8">
          {t("services.page.audience.title", "Is this you?")}
        </h2>
        <ul className="grid gap-3 md:grid-cols-3">
          {service.audience.map((a) => (
            <li key={a} className="tile flex gap-3">
              <Check size={18} className="text-accent shrink-0" />
              {a}
            </li>
          ))}
        </ul>
      </section>

      <Faq
        items={service.faqs}
        title={t("services.page.faq.title", "Questions about this service.")}
      />

      <section className="panel on-dark">
        <div className="wrap">
          <p className="eyebrow">
            {t("services.page.related.eyebrow", "Related")}
          </p>
          <h2>{t("services.page.related.title", "Explore more.")}</h2>
          <div className="chips">
            {related.map((r) => (
              <TransitionLink key={r.slug} href={`/expertise/${r.slug}`}>
                {r.name}
              </TransitionLink>
            ))}
            {seoLinks.map((p) => (
              <TransitionLink key={p.slug} href={seoPath(p.slug)}>
                {p.name}
              </TransitionLink>
            ))}
            {usedBy.map(([name, href]) => (
              <TransitionLink key={href} href={href}>
                {name}
              </TransitionLink>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
