import { notFound } from "next/navigation";
import LandingPage, { landingMetadata } from "@/components/landing/LandingPage";
import { INDUSTRIES, getIndustry } from "@/lib/landing/industries";
import { getAllWorks } from "@/sanity/lib/queries";
import { CLIENT_WORKS } from "@/lib/client-works";
import { getLocalizedLanding } from "@/i18n/content";
import { alternatesFor } from "@/i18n/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return INDUSTRIES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const page = getIndustry((await params).slug);
  return page
    ? {
        ...landingMetadata("industries", page),
        alternates: alternatesFor(`/industries/${page.slug}`),
      }
    : {};
}

export default async function Page({ params }) {
  const page = getLocalizedLanding("industries", (await params).slug);
  if (!page) notFound();
  const works = await getAllWorks().catch(() => CLIENT_WORKS);
  return <LandingPage section="industries" page={page} works={works} />;
}
