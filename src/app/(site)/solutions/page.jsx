import LandingHub from "@/components/landing/LandingHub";
import { SOLUTIONS } from "@/lib/landing/solutions";
import { SEO, canonical } from "@/lib/seo";

const TEXT =
  "Software for the problems businesses actually have: ordering, stock and billing, quotations, HR, bookings and customer support. Each one is something WEFIK has built.";

export const metadata = {
  title: {
    absolute: `Business Software Solutions: Ordering, Billing, HR & More | ${SEO.siteName}`,
  },
  description: TEXT,
  alternates: { canonical: canonical("/solutions") },
  openGraph: {
    type: "website",
    url: canonical("/solutions"),
    title: `Solutions | ${SEO.siteName}`,
    description: TEXT,
    images: [
      {
        url: SEO.ogImage.url,
        width: 1200,
        height: 630,
        alt: "Software solutions by WEFIK",
      },
    ],
  },
};

export default function SolutionsPage() {
  return (
    <LandingHub
      section="solutions"
      eyebrow="Solutions"
      title="Software for the problem in front of you."
      text={TEXT}
      groups={[
        {
          title: "",
          items: SOLUTIONS.map((s) => ({
            name: s.name,
            href: `/solutions/${s.slug}`,
            text: s.metaDescription.split(". ")[0] + ".",
          })),
        },
      ]}
    />
  );
}
