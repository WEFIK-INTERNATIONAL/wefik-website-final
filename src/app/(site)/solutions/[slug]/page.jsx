import { notFound } from "next/navigation";
import LandingPage, { landingMetadata } from "@/components/landing/LandingPage";
import { SOLUTIONS, getSolution } from "@/lib/landing/solutions";
import { getAllWorks } from "@/sanity/lib/queries";
import { CLIENT_WORKS } from "@/lib/client-works";

export const dynamicParams = false;

export function generateStaticParams() {
  return SOLUTIONS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const page = getSolution((await params).slug);
  return page ? landingMetadata("solutions", page) : {};
}

export default async function Page({ params }) {
  const page = getSolution((await params).slug);
  if (!page) notFound();
  const works = await getAllWorks().catch(() => CLIENT_WORKS);
  return <LandingPage section="solutions" page={page} works={works} />;
}
