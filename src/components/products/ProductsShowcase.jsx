import { SectionHead } from "@/components/studio/ui";
import ProductCard from "./ProductCard";
import WefikWorldBanner from "./WefikWorldBanner";
import { PRODUCTS } from "@/lib/products";

const FEATURED = ["weclip", "tillivo", "wefik-hrms"];
const ALL_PRODUCTS_URL = "https://www.wefik.world/";

// Homepage showcase of a few of WEFIK's own products.
export default function ProductsShowcase() {
  const products = FEATURED.map((slug) =>
    PRODUCTS.find((p) => p.slug === slug)
  ).filter(Boolean);

  return (
    <section className="wrap sec" aria-label="WEFIK products">
      <SectionHead
        eyebrow="WEFIK Products"
        title={
          <>
            We don&apos;t just build for clients.{" "}
            <span className="prod-accent">We build our own.</span>
          </>
        }
        text="From AI video editing to billing and HR, we design, build and run our own software too."
        href={ALL_PRODUCTS_URL}
        link="Explore all products"
      />

      <ul className="prod-grid">
        {products.map((p) => (
          <li key={p.slug} className="rv" suppressHydrationWarning>
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
      <WefikWorldBanner className="mt-10" />
    </section>
  );
}
