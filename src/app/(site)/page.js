import Hero38 from "@/components/originkit/hero-38";
import { alternatesFor } from "@/i18n/metadata";
import WorkFolder from "@/components/studio/WorkFolder";
import ServiceRows from "@/components/studio/ServiceRows";
import RatingsShowcase from "@/components/studio/RatingsShowcase";
import ProcessPath from "@/components/studio/ProcessPath";
import WhyUs from "@/components/studio/WhyUs";
import TechStack from "@/components/studio/TechStack";
import TestimonialStage from "@/components/studio/TestimonialStage";
import Care from "@/components/studio/Care";
import Faq from "@/components/studio/Faq";
import { SectionHead } from "@/components/studio/ui";
import BrandStrip from "@/components/studio/BrandStrip";
import ProductsShowcase from "@/components/products/ProductsShowcase";
import SeoDirectory from "@/components/seo/SeoDirectory";
import React, { Suspense } from "react";
import { urlFor } from "@/sanity/lib/image";
import {
  localizedServices,
  getLocalizedService,
  localizedProducts,
} from "@/i18n/content";
import { getT } from "@/i18n/server";
import { m } from "@/i18n/t";
import { getAllWorks, getHomeFeaturedWorks } from "@/sanity/lib/queries";
import { featuredWorkHref, featuredSwap } from "@/lib/featured-works";
import { SEO, canonical, postalAddress } from "@/lib/seo";
import { SOCIALS, LINKS_HUB } from "@/lib/socials";

export const metadata = {
  title: {
    absolute: `${SEO.siteName} — Web Design & Development Agency in Kolkata`,
  },
  description:
    "WEFIK is a Kolkata web design & development agency building websites, apps, UI/UX, Shopify stores and brands for startups and businesses across India.",
  keywords: [
    "digital agency Kolkata",
    "web design agency Kolkata",
    "web development company India",
    "UI UX design Kolkata",
    "branding agency India",
    "Shopify development India",
    "wefik",
    "real life genie",
  ],
  alternates: alternatesFor("/"),
  openGraph: {
    type: "website",
    url: SEO.domain,
    title: `${SEO.siteName} — ${SEO.tagline}`,
    description:
      "Wefik is Kolkata's leading digital agency. Premium web design, development, branding & digital marketing for startups and businesses across India.",
    images: [
      {
        url: "/opengraph-image.jpg",
        width: 1200,
        height: 630,
        alt: `${SEO.siteName} — ${SEO.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [SEO.ogImage.url],
    title: `${SEO.siteName} — ${SEO.tagline}`,
    description:
      "WEFIK is a Kolkata web design & development agency building websites, apps, UI/UX, Shopify stores and brands across India.",
  },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SEO.domain}/#website`,
  url: SEO.domain,
  name: SEO.siteName,
  description: SEO.description,
  publisher: { "@id": `${SEO.domain}/#organization` },
};

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "ProfessionalService"],
  "@id": `${SEO.domain}/#localbusiness`,
  name: SEO.siteName,
  image: `${SEO.domain}/opengraph-image.jpg`,
  url: SEO.domain,
  telephone: SEO.contact.phone,
  email: SEO.contact.email,
  description: SEO.description,
  address: postalAddress(SEO.offices[0]),
  department: SEO.offices.slice(1).map((o) => ({
    "@type": "LocalBusiness",
    name: `${SEO.siteName} — ${o.label}`,
    address: postalAddress(o),
    telephone: SEO.contact.phone,
    url: SEO.domain,
  })),
  areaServed: [
    { "@type": "City", name: "Kolkata" },
    { "@type": "State", name: "West Bengal" },
    { "@type": "Country", name: "India" },
  ],
  priceRange: "$$",
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "10:00",
      closes: "19:00",
    },
  ],
  sameAs: [...SOCIALS.map((s) => s.url), LINKS_HUB.url, ...SEO.profiles],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: SEO.domain,
    },
  ],
};

const BUILDS = [
  m("home.builds.websites", "Websites"),
  m("home.builds.web_apps", "Web apps"),
  m("home.builds.saas", "SaaS"),
  m("home.builds.dashboards", "Dashboards"),
  m("home.builds.ecommerce", "E-commerce"),
];
const cover = (p) =>
  p.coverImage?.asset
    ? urlFor(p.coverImage).width(900).height(675).auto("format").url()
    : null;

// CMS projects first; without any, show WEFIK's own products instead.
function toFolders(projects, works, t) {
  const alt = (title) =>
    t("home.work.preview_alt", "{title}: project preview", { title });
  if (projects.length)
    return projects.slice(0, 4).map((p, i) => {
      // Some slots show a client case study in place of the CMS entry.
      const w = featuredSwap(p, works);
      if (w)
        return {
          href: `/works/${w.slug.current}`,
          title: w.title,
          subtitle: w.tags?.slice(0, 4).join(" · ") || w.category?.title,
          badge: w.category?.title || `0${i + 1}`,
          image: cover(w) ?? w.cover?.src ?? null,
          imageAlt: alt(w.title),
        };
      return {
        href: featuredWorkHref(p, works),
        title: p.title,
        subtitle: p.tags?.join(" · ") || p.category,
        badge: p.category || `0${i + 1}`,
        image: cover(p),
        imageAlt: alt(p.title),
      };
    });
  return localizedProducts()
    .slice(0, 4)
    .map((p) => ({
      href: `/products/${p.slug}`,
      title: p.name,
      subtitle: p.tagline,
      badge: t("home.work.product_badge", "Wefik product"),
      imageAlt: alt(p.name),
      // Real screenshot on the folder's files when the product has one.
      image: p.screenshots?.[0]?.src ?? null,
      product: p,
    }));
}

export default async function Home() {
  const t = getT();
  const [projects, works] = await Promise.all([
    getHomeFeaturedWorks(),
    getAllWorks(),
  ]);
  const folders = toFolders(projects, works, t);
  // The core eight, plus WebMCP, the newest service.
  const all = localizedServices();
  const services = [
    ...all.slice(0, 8),
    all.find((s) => s.slug === "webmcp-development"),
  ].map((s) => ({
    href: `/expertise/${s.slug}`,
    title: s.name,
    sub: s.h1,
    text: s.metaDescription,
    tags: s.includes.slice(0, 3).map(([name]) => name),
    image: `/services/${s.slug}.svg`,
  }));

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(localBusinessSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Hero38 />

      <BrandStrip />

      <section
        className="wrap sec"
        aria-label={t("home.work.aria", "Selected work")}
      >
        <SectionHead
          eyebrow={t("home.work.eyebrow", "Selected work")}
          title={t("home.work.title", "Real products for real clients.")}
          text={t(
            "home.work.text",
            "Websites, apps and brands we have designed, built and shipped."
          )}
          href="/works"
          link={t("home.work.link", "View all projects")}
        />
        <div className="fc-grid">
          {folders.map((f) => (
            <div key={f.href + f.title} className="rv">
              <WorkFolder {...f} />
            </div>
          ))}
        </div>
      </section>

      <section
        className="wrap sec"
        aria-label={t("home.services.aria", "Services")}
      >
        <SectionHead
          eyebrow={t("home.services.eyebrow", "Services")}
          title={t(
            "home.services.title",
            "One studio. One process. From idea to launch."
          )}
          text={t(
            "home.services.text",
            "Everything we build is designed to bring results, not just look good."
          )}
          href="/expertise"
          link={t("home.services.link", "Explore services")}
        />
        <ServiceRows items={services} />
        <p className="build">
          <span>{t("home.builds.label", "What we build")}</span>
          {BUILDS.map((b) => (
            <span key={b.key}>{t(b.key, b.en)}</span>
          ))}
        </p>
      </section>

      <ProcessPath />
      <WhyUs />
      <TechStack />
      <TestimonialStage />
      <RatingsShowcase />
      <Care />
      <Suspense>
        <ProductsShowcase />
      </Suspense>
      <Suspense>
        <SeoDirectory />
      </Suspense>
      <Faq items={getLocalizedService("web-design").faqs} />
    </main>
  );
}
