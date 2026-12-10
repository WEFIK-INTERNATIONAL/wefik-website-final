import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import LeadForm from "@/components/ui/LeadForm";
import ContactCTA from "@/components/ui/ContactCTA";
import {
  SEO_PAGES,
  SEO_GROUPS,
  SEO_HUB_PATH,
  getSeoPage,
  seoApproach,
  seoPath,
} from "@/lib/seo-pages";
import { SEO, canonical } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return SEO_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = getSeoPage(slug);
  if (!page) return {};
  const url = canonical(seoPath(slug));
  return {
    title: { absolute: `${page.title} | ${SEO.siteName}` },
    description: page.desc,
    keywords: page.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title: `${page.title} | ${SEO.siteName}`,
      description: page.desc,
      images: [
        { url: SEO.ogImage.url, width: 1200, height: 630, alt: page.h1 },
      ],
    },
  };
}

const LABEL =
  "font-accent text-text-muted text-[9px] font-bold tracking-[0.38em] uppercase";
const H2 =
  "font-big text-text-primary mt-4 mb-10 leading-none font-black tracking-tight uppercase";
const H2_SIZE = { fontSize: "clamp(2rem, 4.5vw, 3.75rem)" };

export default async function SeoServicePage({ params }) {
  const { slug } = await params;
  const page = getSeoPage(slug);
  if (!page) notFound();

  const url = canonical(seoPath(slug));
  const group = SEO_GROUPS.find((g) => g.id === page.group);
  const related = page.related.map(getSeoPage).filter(Boolean);
  const approach = seoApproach(page);

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${url}/#service`,
      name: page.name,
      serviceType: page.name,
      description: page.desc,
      url,
      provider: { "@id": `${SEO.domain}/#organization` },
      areaServed: { "@type": "Country", name: "India" },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: `${page.name} services`,
        itemListElement: page.includes.map(([name, description]) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name, description },
        })),
      },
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
          name: "SEO Services",
          item: canonical(SEO_HUB_PATH),
        },
        { "@type": "ListItem", position: 3, name: page.name, item: url },
      ],
    },
  ];

  return (
    <main id="main" className="bg-bg-primary text-text-primary overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      {/* Hero */}
      <section className="px-5 pt-32 pb-16 md:px-10 md:pt-40 lg:px-16 lg:pt-48">
        <div className="mx-auto max-w-7xl">
          <nav
            aria-label="Breadcrumb"
            className="text-text-subtle mb-8 text-xs"
          >
            <TransitionLink href={SEO_HUB_PATH} className="hover:text-accent">
              SEO Services
            </TransitionLink>
            <span className="mx-2">/</span>
            <span className="text-text-muted">{group?.title}</span>
            <span className="mx-2">/</span>
            <span className="text-text-primary">{page.name}</span>
          </nav>
          <h1
            className="font-big text-text-primary max-w-5xl leading-[0.95] font-black tracking-tight uppercase"
            style={{ fontSize: "clamp(2.5rem, 6.5vw, 6rem)" }}
          >
            {page.h1}
          </h1>
          <div className="mt-8 grid max-w-6xl gap-6 md:grid-cols-2 md:gap-10">
            {page.intro.map((para) => (
              <p
                key={para.slice(0, 24)}
                className="text-text-muted text-lg leading-relaxed"
              >
                {para}
              </p>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href="#enquire"
              className="bg-accent text-bg-primary inline-flex min-h-14 items-center gap-3 rounded-full px-8 py-3 text-[15px] font-bold transition-all duration-300 hover:-translate-y-0.5"
            >
              Get Your {page.name} Proposal
              <ArrowUpRight size={18} />
            </a>
            <TransitionLink
              href="/free-website-audit"
              className="text-text-primary hover:text-accent text-sm font-semibold underline decoration-current/40 underline-offset-4"
            >
              Or start with a free website audit
            </TransitionLink>
          </div>
        </div>
      </section>

      {/* Why it matters */}
      <section className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <span className={LABEL}>Why it matters</span>
          <h2 className={H2} style={H2_SIZE}>
            Why {page.audience} need {page.name}
          </h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {page.why.map(([title, text], i) => (
              <li
                key={title}
                className="border-border flex flex-col gap-3 rounded-3xl border p-7"
              >
                <span className="font-big text-accent text-5xl leading-none font-black">
                  0{i + 1}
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

      {/* Included */}
      <section className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <span className={LABEL}>What&apos;s included</span>
          <h2 className={H2} style={H2_SIZE}>
            Our {page.name} services
          </h2>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {page.includes.map(([title, text]) => (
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

      {/* Approach */}
      <section className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <span className={LABEL}>Our approach</span>
          <h2 className={H2} style={H2_SIZE}>
            How we work
          </h2>
          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {approach.map(([title, text], i) => (
              <li
                key={title}
                className="border-border flex flex-col gap-3 border-t-2 pt-6"
              >
                <span className="font-accent text-accent text-xs font-bold tracking-[0.2em]">
                  STEP 0{i + 1}
                </span>
                <h3 className="font-big text-text-primary text-2xl leading-tight font-black tracking-wide">
                  {title}
                </h3>
                <p className="text-text-muted text-sm leading-relaxed">
                  {text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Who it's for */}
      <section className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
        <div className="border-accent/40 bg-accent/10 mx-auto grid max-w-7xl gap-8 rounded-[2rem] border p-8 md:grid-cols-[1fr_1.4fr] md:p-12">
          <div>
            <span className={LABEL}>Who it&apos;s for</span>
            <h2
              className="font-big text-text-primary mt-4 leading-none font-black tracking-tight uppercase"
              style={H2_SIZE}
            >
              Built for {page.audience}
            </h2>
          </div>
          <ul className="flex flex-col gap-3">
            {page.who.map((w) => (
              <li
                key={w}
                className="text-text-primary flex items-start gap-3 text-lg"
              >
                <Check size={20} className="text-accent mt-1 shrink-0" />
                {w}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
        <div className="mx-auto max-w-4xl">
          <span className={LABEL}>FAQ</span>
          <h2 className={H2} style={H2_SIZE}>
            {page.name} FAQs
          </h2>
          <div className="border-border divide-border divide-y rounded-3xl border">
            {page.faqs.map(([q, a]) => (
              <details key={q} className="group p-6">
                <summary className="text-text-primary flex cursor-pointer list-none items-center justify-between gap-4">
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
      </section>

      {/* Enquiry */}
      <section
        id="enquire"
        className="scroll-mt-28 px-5 py-16 md:px-10 md:py-24 lg:px-16"
      >
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <span className={LABEL}>Work with WEFIK</span>
            <h2
              className="font-big text-text-primary mt-4 mb-6 leading-none font-black tracking-tight uppercase"
              style={H2_SIZE}
            >
              Get your {page.name} proposal
            </h2>
            <p className="text-text-muted leading-relaxed">
              Tell us about your business and goals. We&apos;ll review your
              website and reply within 24 hours with how we can help.
            </p>
          </div>
          <LeadForm
            defaultService="SEO Services"
            source={seoPath(slug)}
            messagePlaceholder={`Tell us about your business and what you want from ${page.name}.`}
          />
        </div>
      </section>

      {/* Related */}
      <section className="px-5 pb-20 md:px-10 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <span className={LABEL}>Related SEO services</span>
          <h2 className={H2} style={H2_SIZE}>
            You may also need
          </h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <TransitionLink
                  href={seoPath(r.slug)}
                  className="group border-border bg-bg-card hover:border-accent/50 flex h-full flex-col gap-3 rounded-3xl border p-6 transition-colors"
                >
                  <span className="font-big text-text-primary text-2xl font-black tracking-wide">
                    {r.name}
                  </span>
                  <span className="text-text-muted text-sm leading-relaxed">
                    {r.desc}
                  </span>
                  <span className="text-accent mt-auto text-sm font-semibold">
                    Learn more →
                  </span>
                </TransitionLink>
              </li>
            ))}
          </ul>
          <TransitionLink
            href={SEO_HUB_PATH}
            className="text-accent mt-8 inline-flex items-center gap-2 text-sm font-bold tracking-[0.15em] uppercase"
          >
            View all SEO services →
          </TransitionLink>
        </div>
      </section>

      <ContactCTA />
    </main>
  );
}
