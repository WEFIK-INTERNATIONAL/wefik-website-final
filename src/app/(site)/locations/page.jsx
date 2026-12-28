import LandingHub from "@/components/landing/LandingHub";
import { LOCATIONS, CLIENT_COUNTRIES } from "@/lib/landing/locations";
import { getAllWorks } from "@/sanity/lib/queries";
import { CLIENT_WORKS } from "@/lib/client-works";
import { SEO, canonical } from "@/lib/seo";

const TEXT =
  "WEFIK works from Kolkata with clients across India and abroad, in the UK, the United States, Canada, Malaysia and Austria. Here is the work, country by country.";

export const metadata = {
  title: {
    absolute: `Clients Worldwide: Web Design & Development from Kolkata | ${SEO.siteName}`,
  },
  description: TEXT,
  alternates: { canonical: canonical("/locations") },
  openGraph: {
    type: "website",
    url: canonical("/locations"),
    title: `Clients worldwide | ${SEO.siteName}`,
    description: TEXT,
    images: [
      {
        url: SEO.ogImage.url,
        width: 1200,
        height: 630,
        alt: "WEFIK clients worldwide",
      },
    ],
  },
};

export default async function LocationsPage() {
  const works = await getAllWorks().catch(() => CLIENT_WORKS);
  const title = (slug) => works.find((w) => w.slug?.current === slug)?.title;
  return (
    <LandingHub
      section="locations"
      eyebrow="Clients worldwide"
      title="From Kolkata, for clients everywhere."
      text={TEXT}
      groups={[
        {
          title: "Country pages",
          items: LOCATIONS.map((l) => ({
            name: l.name,
            href: `/locations/${l.slug}`,
            text: l.metaDescription.split(". ")[0] + ".",
          })),
        },
        ...CLIENT_COUNTRIES.map(([country, slugs]) => ({
          title: `Work delivered in ${country}`,
          items: slugs
            .filter(title)
            .map((s) => ({ name: title(s), href: `/works/${s}` })),
        })).filter((g) => g.items.length),
      ]}
    />
  );
}
