import TransitionLink from "@/components/ui/TransitionLink";
import LandingHub from "@/components/landing/LandingHub";
import { INDUSTRY_GROUPS } from "@/lib/landing/industries";
import { getT } from "@/i18n/server";
import { m } from "@/i18n/t";
import { localizedLanding } from "@/i18n/content";
import { alternatesFor } from "@/i18n/metadata";
import { SEO, canonical } from "@/lib/seo";

const TEXT =
  "Websites and software built around how your industry works: from restaurants and clinics to wholesalers, equipment suppliers and SaaS companies.";

export const metadata = {
  title: {
    absolute: `Industries We Build For: Websites & Software by Industry | ${SEO.siteName}`,
  },
  description: TEXT,
  alternates: alternatesFor("/industries"),
  openGraph: {
    type: "website",
    url: canonical("/industries"),
    title: `Industries | ${SEO.siteName}`,
    description: TEXT,
    images: [
      {
        url: SEO.ogImage.url,
        width: 1200,
        height: 630,
        alt: "Industries WEFIK builds for",
      },
    ],
  },
};

// Group names in the page's language (the data keeps the English).
const GROUP_NAMES = {
  commerce: m("industries.group.commerce", "Retail, wholesale & trade"),
  services: m("industries.group.services", "Services & professions"),
  people: m("industries.group.people", "Health, education & hospitality"),
  tech: m("industries.group.tech", "Technology & industry"),
};

export default function IndustriesPage() {
  const t = getT();
  const INDUSTRIES = localizedLanding("industries");
  return (
    <LandingHub
      section="industries"
      eyebrow={t("industries.hub.eyebrow", "Industries")}
      title={t("industries.hub.title", "Built for how your industry works.")}
      text={t(
        "industries.hub.text",
        "Websites and software built around how your industry works: from restaurants and clinics to wholesalers, equipment suppliers and SaaS companies."
      )}
      groups={INDUSTRY_GROUPS.map(([id, title]) => ({
        title: GROUP_NAMES[id] ? t(GROUP_NAMES[id].key, title) : title,
        items: INDUSTRIES.filter((i) => i.group === id).map((i) => ({
          name: i.name,
          href: `/industries/${i.slug}`,
          text: i.metaDescription.split(". ")[0] + ".",
        })),
      }))}
      footer={
        <p className="lead">
          {t("industries.hub.footer", "Looking for work in your country?")}{" "}
          <TransitionLink href="/locations" className="more">
            {t("industries.hub.footerLink", "See our clients worldwide")}
          </TransitionLink>
        </p>
      }
    />
  );
}
