import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import LeadForm from "@/components/ui/LeadForm";
import { SectionHead } from "@/components/studio/ui";
import Faq from "@/components/studio/Faq";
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

const TONES = ["is-lime", "is-cyan", "is-rose", "is-deep", "is-ink", "is-lime"];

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
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <header className="wrap page-hero">
        <nav aria-label="Breadcrumb" className="pd-crumb">
          <TransitionLink href={SEO_HUB_PATH}>SEO Services</TransitionLink>
          <span aria-hidden="true">/</span>
          <span>{group?.title}</span>
          <span aria-hidden="true">/</span>
          <span>{page.name}</span>
        </nav>
        <h1>{page.h1}</h1>
        <div className="sd-intro">
          {page.intro.map((para) => (
            <p key={para.slice(0, 24)} className="lead">
              {para}
            </p>
          ))}
        </div>
        <div className="cr-actions">
          <a className="ct-btn is-dark" href="#enquire">
            Get your {page.name} proposal
            <i aria-hidden="true">
              <ArrowRight size={16} />
            </i>
          </a>
          <TransitionLink href="/free-website-audit" className="more">
            Or start with a free website audit
          </TransitionLink>
        </div>
      </header>

      <section className="wrap sec" aria-label="Why it matters">
        <SectionHead
          eyebrow="Why it matters"
          title={`Why ${page.audience} need ${page.name}`}
          text="The reasons it pays off, in plain terms."
        />
        <ol className="au-steps">
          {page.why.map(([title, text], i) => (
            <li key={title} className="rv">
              <b aria-hidden="true">0{i + 1}</b>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap sec" aria-label="What's included">
        <SectionHead
          eyebrow="What's included"
          title={
            /services$/i.test(page.name)
              ? `Our ${page.name}`
              : `Our ${page.name} services`
          }
          text="Everything we do for you, nothing you don't need."
        />
        <ul className="cr-culture au-areas">
          {page.includes.map(([title, text], i) => (
            <li key={title} className={`ct-card ${TONES[i % TONES.length]} rv`}>
              <span className="ct-glow" aria-hidden="true" />
              <span className="ct-ico" aria-hidden="true">
                <Check size={22} />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap sec" aria-label="Our approach">
        <SectionHead
          eyebrow="Our approach"
          title="How we work."
          text="A clear path from first look to measurable results."
        />
        <ol className="sd-steps">
          {approach.map(([title, text], i) => (
            <li key={title} className="rv">
              <span>Step 0{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap sec" aria-label="Who it's for">
        <div className="cr-empty sd-who">
          <span className="ct-glow" aria-hidden="true" />
          <div>
            <p className="eyebrow">Who it&apos;s for</p>
            <h2>Built for {page.audience}</h2>
          </div>
          <ul className="sd-who-list">
            {page.who.map((w) => (
              <li key={w}>
                <Check size={20} aria-hidden="true" />
                {w}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Faq title={`${page.name} FAQs.`} items={page.faqs} />

      <section id="enquire" className="wrap sec scroll-mt-28">
        <div className="ct-grid">
          <div className="ct-form">
            <p className="eyebrow">Work with WEFIK</p>
            <h2 className="au-h">Get your {page.name} proposal.</h2>
            <p className="lead">
              Tell us about your business and goals. We&apos;ll review your
              website and reply within 24 hours with how we can help.
            </p>
            <LeadForm
              defaultService="SEO Services"
              source={seoPath(slug)}
              messagePlaceholder={`Tell us about your business and what you want from ${page.name}.`}
            />
          </div>
          <aside className="ct-details au-side">
            <span className="ct-glow" aria-hidden="true" />
            <h3>What happens next</h3>
            <ul>
              <li>We review your website</li>
              <li>We reply within 24 hours</li>
              <li>You get a clear plan and price</li>
              <li>No obligation</li>
            </ul>
          </aside>
        </div>
      </section>

      <section className="wrap bl-sec" aria-label="Related SEO services">
        <p className="eyebrow">Related SEO services</p>
        <h2 className="pd-more-h">You may also need</h2>
        <ul className="sh-grid">
          {related.map((r) => (
            <li key={r.slug}>
              <TransitionLink href={seoPath(r.slug)} className="sh-card">
                <span className="sh-name">{r.name}</span>
                <span className="sh-desc">{r.desc}</span>
                <span className="pc-go" aria-hidden="true">
                  <ArrowRight size={16} />
                </span>
              </TransitionLink>
            </li>
          ))}
        </ul>
        <p className="sd-all">
          <TransitionLink href={SEO_HUB_PATH} className="more">
            View all SEO services
          </TransitionLink>
        </p>
      </section>
    </main>
  );
}
