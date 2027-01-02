import { SectionHead } from "@/components/studio/ui";
import ProductCard from "./ProductCard";
import WefikWorldBanner from "./WefikWorldBanner";
import { localizedProducts } from "@/i18n/content";
import { getT } from "@/i18n/server";

const FEATURED = ["weclip", "tillivo", "wefik-hrms"];
const ALL_PRODUCTS_URL = "https://www.wefik.world/";

// Homepage showcase of a few of WEFIK's own products.
export default function ProductsShowcase() {
  const t = getT();
  const all = localizedProducts();
  const products = FEATURED.map((slug) =>
    all.find((p) => p.slug === slug)
  ).filter(Boolean);

  return (
    <section
      className="wrap sec"
      aria-label={t("products.showcase.label", "WEFIK products")}
    >
      <SectionHead
        eyebrow={t("products.showcase.eyebrow", "WEFIK Products")}
        title={
          <>
            {t("products.showcase.title", "We don't just build for clients.")}{" "}
            <span className="prod-accent">
              {t("products.showcase.titleAccent", "We build our own.")}
            </span>
          </>
        }
        text={t(
          "products.showcase.text",
          "From AI video editing to billing and HR, we design, build and run our own software too."
        )}
        href={ALL_PRODUCTS_URL}
        link={t("products.showcase.link", "Explore all products")}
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
