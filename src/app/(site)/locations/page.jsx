import LandingHub from "@/components/landing/LandingHub";
import { CLIENT_COUNTRIES } from "@/lib/landing/locations";
import { getT } from "@/i18n/server";
import { m } from "@/i18n/t";
import { localizedLanding } from "@/i18n/content";
import { alternatesFor } from "@/i18n/metadata";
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
  alternates: alternatesFor("/locations"),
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

// Country names in the page's language.
const COUNTRY = {
  India: m("locations.country.india", "India"),
  "United Kingdom": m("locations.country.uk", "United Kingdom"),
  "United States": m("locations.country.us", "United States"),
  Canada: m("locations.country.canada", "Canada"),
  Malaysia: m("locations.country.malaysia", "Malaysia"),
  Austria: m("locations.country.austria", "Austria"),
};

export default async function LocationsPage() {
  const t = getT();
  const LOCATIONS = localizedLanding("locations");
  const country = (c) => (COUNTRY[c] ? t(COUNTRY[c].key, c) : c);
  const works = await getAllWorks().catch(() => CLIENT_WORKS);
  const title = (slug) => works.find((w) => w.slug?.current === slug)?.title;
  return (
    <LandingHub
      section="locations"
      eyebrow={t("locations.hub.eyebrow", "Clients worldwide")}
      title={t("locations.hub.title", "From Kolkata, for clients everywhere.")}
      text={t(
        "locations.hub.text",
        "WEFIK works from Kolkata with clients across India and abroad, in the UK, the United States, Canada, Malaysia and Austria. Here is the work, country by country."
      )}
      groups={[
        {
          title: t("locations.hub.countryPages", "Country pages"),
          items: LOCATIONS.map((l) => ({
            name: l.name,
            href: `/locations/${l.slug}`,
            text: l.metaDescription.split(". ")[0] + ".",
          })),
        },
        ...CLIENT_COUNTRIES.map(([country_, slugs]) => ({
          title: t("locations.hub.workIn", "Work delivered in {country}", {
            country: country(country_),
          }),
          items: slugs
            .filter(title)
            .map((s) => ({ name: title(s), href: `/works/${s}` })),
        })).filter((g) => g.items.length),
      ]}
    />
  );
}
