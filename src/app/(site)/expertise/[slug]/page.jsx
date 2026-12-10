import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import LeadForm from "@/components/ui/LeadForm";
import ContactCTA from "@/components/ui/ContactCTA";
import { SERVICES, getService } from "@/lib/services";
import { SEO, canonical } from "@/lib/seo";
import { getSeoPage, seoPath } from "@/lib/seo-pages";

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
    alternates: { canonical: url },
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

const LABEL =
  "font-accent text-text-muted text-[9px] font-bold tracking-[0.38em] uppercase";

export default async function ServicePage({ params }) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const url = canonical(`/expertise/${slug}`);
  const related = service.related.map(getService).filter(Boolean);
  const seoLinks = (SEO_LINKS[slug] ?? []).map(getSeoPage).filter(Boolean);

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${url}/#service`,
      name: service.name,
      serviceType: service.name,
      description: service.metaDescription,
      url,
      provider: { "@id": `${SEO.domain}/#organization` },
      areaServed: [
        { "@type": "City", name: "Kolkata" },
        { "@type": "Country", name: "India" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: service.name,
        itemListElement: service.includes.map(([name, description]) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name, description },
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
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
        { "@type": "ListItem", position: 3, name: service.name, item: url },
      ],
    },
  ];

  return (
    <main id="main" className="bg-bg-primary text-text-primary overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <section className="relative px-5 pt-32 pb-16 md:px-10 md:pt-40 lg:px-16 lg:pt-48">
        <div className="mx-auto max-w-7xl">
          <nav aria-label="Breadcrumb" className="mb-10">
            <ol className="text-text-muted flex flex-wrap items-center gap-2 text-sm">
              <li>
                <TransitionLink href="/" className="hover:text-accent">
                  Home
                </TransitionLink>
              </li>
              <li aria-hidden>/</li>
              <li>
                <TransitionLink href="/expertise" className="hover:text-accent">
                  Expertise
                </TransitionLink>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-text-primary">
                {service.name}
              </li>
            </ol>
          </nav>

          <h1
            className="font-big text-text-primary max-w-5xl leading-[0.95] font-black tracking-tight uppercase"
            style={{ fontSize: "clamp(2.8rem, 7.5vw, 7rem)" }}
          >
            {service.h1}
          </h1>

          <div className="mt-10 grid gap-6 md:grid-cols-2 md:gap-12">
            {service.intro.map((p) => (
              <p
                key={p.slice(0, 24)}
                className="text-text-muted text-base leading-relaxed md:text-lg"
              >
                {p}
              </p>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href="#enquire"
              className="bg-accent text-bg-primary inline-flex h-13 items-center gap-3 rounded-full px-7 text-[15px] font-bold transition-all duration-300 hover:-translate-y-0.5"
            >
              Get a free consultation
              <ArrowUpRight size={18} />
            </a>
            <TransitionLink
              href="/works"
              className="border-border text-text-primary hover:border-accent inline-flex h-13 items-center gap-3 rounded-full border px-7 text-[15px] font-bold transition-colors"
            >
              See our work
            </TransitionLink>
          </div>
        </div>
      </section>

      <section className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <span className={LABEL}>What&apos;s included</span>
          <h2
            className="font-big text-text-primary mt-4 mb-10 leading-none font-black tracking-tight uppercase"
            style={{ fontSize: "clamp(2rem, 4.5vw, 3.75rem)" }}
          >
            Our {service.name} services
          </h2>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {service.includes.map(([title, text]) => (
              <li
                key={title}
                className="border-border bg-bg-card flex flex-col gap-4 rounded-3xl border p-7"
              >
                <span className="bg-accent text-bg-primary flex h-10 w-10 items-center justify-center rounded-full">
                  <Check size={16} />
                </span>
                <h3 className="font-big text-text-primary text-2xl leading-tight font-black tracking-wide">
                  {title}
                </h3>
                <p className="text-text-muted text-sm leading-relaxed">
                  {text}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {seoLinks.length > 0 && (
        <section className="px-5 pb-4 md:px-10 lg:px-16">
          <div className="border-border mx-auto flex max-w-7xl flex-col gap-4 rounded-3xl border p-6 md:flex-row md:items-center md:justify-between md:p-8">
            <p className="text-text-primary font-semibold">
              Want more visitors from search? Pair {service.name} with:
            </p>
            <ul className="flex flex-wrap gap-2">
              {seoLinks.map((p) => (
                <li key={p.slug}>
                  <TransitionLink
                    href={seoPath(p.slug)}
                    className="border-accent/40 bg-accent/10 hover:border-accent text-text-primary inline-flex rounded-full border px-4 py-2 text-sm font-semibold transition-colors"
                  >
                    {p.name}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <span className={LABEL}>Who it&apos;s for</span>
            <h2
              className="font-big text-text-primary mt-4 mb-8 leading-none font-black tracking-tight uppercase"
              style={{ fontSize: "clamp(2rem, 4.5vw, 3.75rem)" }}
            >
              Built for
            </h2>
            <ul className="flex flex-col gap-3">
              {service.audience.map((a) => (
                <li
                  key={a}
                  className="text-text-primary flex items-start gap-3 text-lg"
                >
                  <span className="bg-accent-bright mt-2.5 h-2 w-2 shrink-0 rounded-full" />
                  {a}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <span className={LABEL}>FAQ</span>
            <h2
              className="font-big text-text-primary mt-4 mb-8 leading-none font-black tracking-tight uppercase"
              style={{ fontSize: "clamp(2rem, 4.5vw, 3.75rem)" }}
            >
              Common questions
            </h2>
            <div className="border-border divide-border divide-y rounded-3xl border">
              {service.faqs.map(([q, a]) => (
                <details key={q} className="group p-6">
                  <summary className="text-text-primary flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                    <h3 className="text-xl leading-snug tracking-wide">{q}</h3>
                    <span
                      aria-hidden
                      className="text-accent text-2xl transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="text-text-muted mt-3 leading-relaxed">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        id="enquire"
        className="scroll-mt-28 px-5 py-16 md:px-10 md:py-24 lg:px-16"
      >
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <span className={LABEL}>Start a project</span>
            <h2
              className="font-big text-text-primary mt-4 mb-6 leading-none font-black tracking-tight uppercase"
              style={{ fontSize: "clamp(2rem, 4.5vw, 3.75rem)" }}
            >
              Tell us what you need
            </h2>
            <p className="text-text-muted leading-relaxed">
              Share a few details and we&apos;ll reply within 24 hours. Prefer
              to talk? Email{" "}
              <a href="mailto:info@wefik.in" className="text-accent underline">
                info@wefik.in
              </a>{" "}
              or call{" "}
              <a href="tel:+919609653522" className="text-accent underline">
                +91 96096 53522
              </a>
              .
            </p>
          </div>
          <LeadForm
            defaultService={service.name}
            source={`/expertise/${slug}`}
          />
        </div>
      </section>

      <section className="px-5 pb-16 md:px-10 md:pb-24 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <span className={LABEL}>Related services</span>
          <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <TransitionLink
                  href={`/expertise/${r.slug}`}
                  className="group border-border bg-bg-card hover:border-accent/40 flex items-center justify-between rounded-3xl border p-6 transition-colors"
                >
                  <span className="font-big text-text-primary text-xl font-black">
                    {r.name}
                  </span>
                  <ArrowUpRight
                    size={18}
                    className="text-accent transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </TransitionLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ContactCTA />
    </main>
  );
}
