import { ArrowUpRight, Check } from "lucide-react";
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

const LABEL =
  "font-accent text-text-muted text-[9px] font-bold tracking-[0.38em] uppercase";
const H2 =
  "font-big text-text-primary mt-4 mb-10 leading-none font-black tracking-tight uppercase";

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
    <main id="main" className="bg-bg-primary text-text-primary overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <section className="px-5 pt-32 pb-16 md:px-10 md:pt-40 lg:px-16 lg:pt-48">
        <div className="mx-auto max-w-7xl">
          <span className="bg-accent-bright font-accent inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[10px] font-bold tracking-[0.3em] text-black uppercase">
            Complimentary review for growing businesses
          </span>
          <h1
            className="font-big text-text-primary mt-8 max-w-5xl leading-[0.95] font-black tracking-tight uppercase"
            style={{ fontSize: "clamp(2.8rem, 7.5vw, 7rem)" }}
          >
            Free Website Audit
          </h1>
          <p className="text-text-muted mt-8 max-w-2xl text-lg leading-relaxed md:text-xl">
            Find out what&apos;s holding your website back. The WEFIK team
            reviews your site&apos;s design, UI/UX, performance, SEO and
            usability, and shows you the changes that will make it perform
            better.
          </p>
          <a
            href="#audit-form"
            className="bg-accent text-bg-primary mt-10 inline-flex h-14 items-center gap-3 rounded-full px-8 text-[15px] font-bold transition-all duration-300 hover:-translate-y-0.5"
          >
            Book Your Free Audit
            <ArrowUpRight size={18} />
          </a>
        </div>
      </section>

      <section className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <span className={LABEL}>What we review</span>
          <h2
            className={H2}
            style={{ fontSize: "clamp(2rem, 4.5vw, 3.75rem)" }}
          >
            Six areas, one clear plan
          </h2>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {AUDIT_AREAS.map(([title, text]) => (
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

      <section className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <span className={LABEL}>How it works</span>
          <h2
            className={H2}
            style={{ fontSize: "clamp(2rem, 4.5vw, 3.75rem)" }}
          >
            Three simple steps
          </h2>
          <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {STEPS.map(([title, text], i) => (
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
          </ol>
        </div>
      </section>

      <section
        id="audit-form"
        className="scroll-mt-28 px-5 py-16 md:px-10 md:py-24 lg:px-16"
      >
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <span className={LABEL}>Request your audit</span>
            <h2
              className="font-big text-text-primary mt-4 mb-6 leading-none font-black tracking-tight uppercase"
              style={{ fontSize: "clamp(2rem, 4.5vw, 3.75rem)" }}
            >
              Get your free website audit
            </h2>
            <p className="text-text-muted leading-relaxed">
              Share your website and we&apos;ll be in touch within 24 hours. No
              cost and no obligation.
            </p>
          </div>
          <LeadForm
            requireWebsite
            defaultService="Free Website Audit"
            source={AUDIT_PATH}
            submitLabel="Get My Free Audit"
            messagePlaceholder="What would you like your website to do better? (more leads, faster pages, better rankings…)"
          />
        </div>
      </section>

      <section className="px-5 pb-24 md:px-10 lg:px-16">
        <div className="mx-auto max-w-4xl">
          <span className={LABEL}>FAQ</span>
          <h2
            className={H2}
            style={{ fontSize: "clamp(2rem, 4.5vw, 3.75rem)" }}
          >
            Common questions
          </h2>
          <div className="border-border divide-border divide-y rounded-3xl border">
            {AUDIT_FAQS.map(([q, a]) => (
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
    </main>
  );
}
