import { ArrowRight, Check } from "lucide-react";
import { SectionHead } from "@/components/studio/ui";
import Faq from "@/components/studio/Faq";
import LeadForm from "@/components/ui/LeadForm";
import { AUDIT_AREAS, AUDIT_FAQS, AUDIT_PATH } from "@/lib/audit";
import { SEO, canonical } from "@/lib/seo";

const URL = canonical(AUDIT_PATH);
const DESCRIPTION =
  "Get a free website audit from WEFIK, a Kolkata web agency. We review your design, UI/UX, performance, SEO and usability and show you what to improve.";

export const metadata = {
  title: {
    absolute: `Free Website Audit — Design, SEO & UX Review | ${SEO.siteName}`,
  },
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    type: "website",
    url: URL,
    title: `Free Website Audit | ${SEO.siteName}`,
    description: DESCRIPTION,
    images: [
      {
        url: SEO.ogImage.url,
        width: 1200,
        height: 630,
        alt: "WEFIK Free Website Audit",
      },
    ],
  },
};

const STEPS = [
  [
    "Share your website",
    "Tell us your website address and what you want it to achieve.",
  ],
  [
    "We review it",
    "Our team checks design, UI/UX, performance, SEO and usability.",
  ],
  [
    "Get your findings",
    "We walk you through what's holding the site back and how to fix it.",
  ],
];

const TONES = ["is-lime", "is-cyan", "is-rose", "is-deep", "is-ink", "is-lime"];

const schema = [
  {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${URL}/#service`,
    name: "Free Website Audit",
    serviceType: "Website audit",
    description: DESCRIPTION,
    url: URL,
    provider: { "@id": `${SEO.domain}/#organization` },
    areaServed: { "@type": "Country", name: "India" },
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR", url: URL },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: AUDIT_FAQS.map(([q, a]) => ({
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
        name: "Free Website Audit",
        item: URL,
      },
    ],
  },
];

export default function FreeWebsiteAuditPage() {
  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <header className="wrap page-hero">
        <p className="eyebrow">Complimentary review for growing businesses</p>
        <h1>
          Free <span className="prod-accent">website audit.</span>
        </h1>
        <p className="lead">
          Find out what&apos;s holding your website back. The WEFIK team reviews
          your site&apos;s design, UI/UX, performance, SEO and usability, and
          shows you the changes that will make it perform better.
        </p>
        <a className="ct-btn is-dark" href="#audit-form">
          Book your free audit
          <i aria-hidden="true">
            <ArrowRight size={16} />
          </i>
        </a>
      </header>

      <section className="wrap sec" aria-label="What we review">
        <SectionHead
          eyebrow="What we review"
          title="Six areas, one clear plan."
          text="A short, honest look at everything that decides whether visitors turn into customers."
        />
        <ul className="cr-culture au-areas">
          {AUDIT_AREAS.map(([title, text], i) => (
            <li key={title} className={`ct-card ${TONES[i]} rv`}>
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

      <section className="wrap sec" aria-label="How it works">
        <SectionHead
          eyebrow="How it works"
          title="Three simple steps."
          text="No call needed to get started. Send us your address and we take it from there."
        />
        <ol className="au-steps">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="rv">
              <b aria-hidden="true">0{i + 1}</b>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="audit-form" className="wrap sec scroll-mt-28">
        <div className="ct-grid">
          <div className="ct-form">
            <p className="eyebrow">Request your audit</p>
            <h2 className="au-h">Get your free website audit.</h2>
            <p className="lead">
              Share your website and we&apos;ll be in touch within 24 hours. No
              cost and no obligation.
            </p>
            <LeadForm
              requireWebsite
              defaultService="Free Website Audit"
              source={AUDIT_PATH}
              submitLabel="Get My Free Audit"
              messagePlaceholder="What would you like your website to do better? (more leads, faster pages, better rankings…)"
            />
          </div>
          <aside className="ct-details au-side">
            <span className="ct-glow" aria-hidden="true" />
            <h3>What you get</h3>
            <ul>
              <li>A written review of your site</li>
              <li>The fixes that matter most, in order</li>
              <li>A reply within 24 hours</li>
              <li>No cost, no obligation</li>
            </ul>
          </aside>
        </div>
      </section>

      <Faq title="Common questions." items={AUDIT_FAQS} />
    </main>
  );
}
