import { buildLlmsFull } from "@/lib/llms";
import { PRODUCTS } from "@/lib/products";
import { SERVICES } from "@/lib/services";
import { getAllWorks } from "@/sanity/lib/queries";
import { CLIENT_WORKS } from "@/lib/client-works";
import { INDUSTRIES } from "@/lib/landing/industries";
import { SOLUTIONS } from "@/lib/landing/solutions";
import { LOCATIONS } from "@/lib/landing/locations";

export const revalidate = 86400;

export async function GET() {
  const works = await getAllWorks().catch(() => CLIENT_WORKS);
  return new Response(
    buildLlmsFull({
      products: PRODUCTS,
      services: SERVICES,
      works,
      industries: INDUSTRIES,
      solutions: SOLUTIONS,
      locations: LOCATIONS,
    }),
    {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    }
  );
}
