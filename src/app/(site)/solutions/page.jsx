import LandingHub from "@/components/landing/LandingHub";
import { getT } from "@/i18n/server";
import { localizedLanding } from "@/i18n/content";
import { alternatesFor } from "@/i18n/metadata";
import { SEO, canonical } from "@/lib/seo";

const TEXT =
  "Software for the problems businesses actually have: ordering, stock and billing, quotations, HR, bookings and customer support. Each one is something WEFIK has built.";

export const metadata = {
  title: {
    absolute: `Business Software Solutions: Ordering, Billing, HR & More | ${SEO.siteName}`,
  },
  description: TEXT,
  alternates: alternatesFor("/solutions"),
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
  const t = getT();
  const SOLUTIONS = localizedLanding("solutions");
  return (
    <LandingHub
      section="solutions"
      eyebrow={t("solutions.hub.eyebrow", "Solutions")}
      title={t(
        "solutions.hub.title",
        "Software for the problem in front of you."
      )}
      text={t(
        "solutions.hub.text",
        "Software for the problems businesses actually have: ordering, stock and billing, quotations, HR, bookings and customer support. Each one is something WEFIK has built."
      )}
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
