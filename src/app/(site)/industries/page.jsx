import TransitionLink from "@/components/ui/TransitionLink";
import LandingHub from "@/components/landing/LandingHub";
import { INDUSTRIES, INDUSTRY_GROUPS } from "@/lib/landing/industries";
import { SEO, canonical } from "@/lib/seo";

const TEXT =
  "Websites and software built around how your industry works: from restaurants and clinics to wholesalers, equipment suppliers and SaaS companies.";

export const metadata = {
  title: {
    absolute: `Industries We Build For: Websites & Software by Industry | ${SEO.siteName}`,
  },
  description: TEXT,
  alternates: { canonical: canonical("/industries") },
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

export default function IndustriesPage() {
  return (
    <LandingHub
      section="industries"
      eyebrow="Industries"
      title="Built for how your industry works."
      text={TEXT}
      groups={INDUSTRY_GROUPS.map(([id, title]) => ({
        title,
        items: INDUSTRIES.filter((i) => i.group === id).map((i) => ({
          name: i.name,
          href: `/industries/${i.slug}`,
          text: i.metaDescription.split(". ")[0] + ".",
        })),
      }))}
      footer={
        <p className="lead">
          Looking for work in your country?{" "}
          <TransitionLink href="/locations" className="more">
            See our clients worldwide
          </TransitionLink>
        </p>
      }
    />
  );
}
