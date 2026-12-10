import { ArrowRight, ArrowUpRight } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import ProductLogo from "./ProductLogo";
import { PRODUCTS } from "@/lib/products";

// Homepage showcase of WEFIK's own products.
export default function ProductsShowcase({ className = "" }) {
  return (
    <section
      aria-labelledby="products-showcase-title"
      className={`px-5 py-20 md:px-10 md:py-28 lg:px-16 ${className}`}
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="font-accent text-text-muted text-[9px] font-bold tracking-[0.38em] uppercase">
              WEFIK Products
            </span>
            <h2
              id="products-showcase-title"
              className="font-big text-text-primary mt-4 leading-[0.95] font-black tracking-tight uppercase"
              style={{ fontSize: "clamp(2.2rem, 5vw, 4.25rem)" }}
            >
              We don&apos;t just build for clients.{" "}
              <span className="text-accent">We build our own.</span>
            </h2>
          </div>
          <p className="text-text-muted max-w-sm text-base leading-relaxed">
            From AI video editing to HR, billing and WordPress security, WEFIK
            designs, builds and runs its own ecosystem of software products.
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTS.map((p) => (
            <li key={p.slug}>
              <TransitionLink
                href={`/products/${p.slug}`}
                className="group border-border bg-bg-card hover:border-accent/50 relative flex h-full flex-col gap-5 overflow-hidden rounded-3xl border p-6 transition-[border-color,transform] duration-500 hover:-translate-y-1"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-40"
                  style={{ background: p.color[1] }}
                />
                <span className="relative flex items-start justify-between">
                  <ProductLogo product={p} size={52} />
                  <ArrowUpRight
                    size={18}
                    className="text-text-subtle group-hover:text-accent transition-colors"
                  />
                </span>
                <span className="relative flex flex-col gap-1.5">
                  <span className="font-big text-text-primary text-2xl leading-tight font-black tracking-wide">
                    {p.name}
                  </span>
                  <span className="text-accent text-[11px] font-bold tracking-[0.15em] uppercase">
                    {p.category}
                  </span>
                  <span className="text-text-muted mt-1 text-sm leading-relaxed">
                    {p.tagline}
                  </span>
                </span>
              </TransitionLink>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex justify-center">
          <TransitionLink
            href="/products"
            className="group bg-accent text-bg-primary inline-flex h-14 items-center gap-3 rounded-full px-8 text-[15px] font-bold whitespace-nowrap transition-all duration-300 hover:-translate-y-0.5"
          >
            Explore All Products
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </TransitionLink>
        </div>
      </div>
    </section>
  );
}
