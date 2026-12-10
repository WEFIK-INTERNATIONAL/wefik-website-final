import HeroSection from "@/components/home/HeroSection";
import TechTicker from "@/components/home/TechTicker";
import StatsStrip from "@/components/home/StatsStrip";
import Introduction from "@/components/home/Introduction";
import SelectedWorks from "@/components/home/SelectedWorks";
import Process from "@/components/home/Process";
import Expertise from "@/components/home/Expertise";
import Testimonials from "@/components/home/Testimonials";
import CTA from "@/components/home/CTA";
import AuditBanner from "@/components/ui/AuditBanner";
import MaintenanceHighlight from "@/components/ui/MaintenanceHighlight";
import ProductsShowcase from "@/components/products/ProductsShowcase";
import SeoDirectory from "@/components/seo/SeoDirectory";
import React, { Suspense } from "react";
import { getHomeFeaturedWorks } from "@/sanity/lib/queries";
import { SEO, canonical, postalAddress } from "@/lib/seo";
import { SOCIALS } from "@/lib/socials";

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
  alternates: {
    canonical: SEO.domain,
  },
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
  sameAs: SOCIALS.map((s) => s.url),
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

export default async function Home() {
  const projects = await getHomeFeaturedWorks();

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
      <HeroSection />
      {/* Each section is its own Suspense boundary: everything is still
          server-rendered in full, but React hydrates the sections one by one
          (top to bottom), yielding in between instead of one long task. */}
      <Suspense>
        <StatsStrip />
      </Suspense>
      <Suspense>
        <Introduction />
      </Suspense>
      <Suspense>
        <SelectedWorks projects={projects} />
      </Suspense>
      <Suspense>
        <Expertise />
      </Suspense>
      <Suspense>
        <ProductsShowcase />
      </Suspense>
      <Suspense>
        <Process />
      </Suspense>
      <Suspense>
        <MaintenanceHighlight />
      </Suspense>
      <Suspense>
        <SeoDirectory />
      </Suspense>
      <Suspense>
        <TechTicker />
      </Suspense>
      <Suspense>
        <Testimonials />
      </Suspense>
      <Suspense>
        <AuditBanner />
      </Suspense>
      <Suspense>
        <CTA />
      </Suspense>
    </main>
  );
}
