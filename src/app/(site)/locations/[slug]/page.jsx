import { notFound } from "next/navigation";
import LandingPage, { landingMetadata } from "@/components/landing/LandingPage";
import { LOCATIONS, getLocation } from "@/lib/landing/locations";
import { getAllWorks } from "@/sanity/lib/queries";
import { CLIENT_WORKS } from "@/lib/client-works";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCATIONS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const page = getLocation((await params).slug);
  return page ? landingMetadata("locations", page) : {};
}

export default async function Page({ params }) {
  const page = getLocation((await params).slug);
  if (!page) notFound();
  const works = await getAllWorks().catch(() => CLIENT_WORKS);
  return <LandingPage section="locations" page={page} works={works} />;
}
