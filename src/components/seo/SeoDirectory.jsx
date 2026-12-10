import { ArrowRight } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import {
  SEO_HUB_PATH,
  SEO_PAGES,
  seoPagesInGroup,
  seoPath,
} from "@/lib/seo-pages";

// Featured specialized services shown as cards; industries shown as chips.
const FEATURED = ["local-seo", "technical-seo", "ai-rankings", "ecommerce-seo"];

const CHIP =
  "border-border bg-bg-card hover:border-accent/50 hover:text-accent text-text-primary inline-flex rounded-full border px-4 py-2 text-sm font-semibold transition-colors";

export default function SeoDirectory({ className = "" }) {
  const featured = FEATURED.map((s) => SEO_PAGES.find((p) => p.slug === s));
  const industries = seoPagesInGroup("industry");
  const platforms = seoPagesInGroup("platform");

  return (
    <section
      aria-labelledby="seo-directory-title"
      className={`px-5 py-16 md:px-10 md:py-24 lg:px-16 ${className}`}
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="font-accent text-text-muted text-[9px] font-bold tracking-[0.38em] uppercase">
              SEO Services
            </span>
            <h2
              id="seo-directory-title"
              className="font-big text-text-primary mt-4 leading-[0.95] font-black tracking-tight uppercase"
              style={{ fontSize: "clamp(2.2rem, 5vw, 4.25rem)" }}
            >
              SEO built for <span className="text-accent">your industry.</span>
            </h2>
          </div>
          <p className="text-text-muted max-w-sm text-base leading-relaxed">
            {SEO_PAGES.length} dedicated SEO services, from local and technical
            SEO to AI rankings and SEO for your industry or platform.
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => (
            <li key={p.slug}>
              <TransitionLink
                href={seoPath(p.slug)}
                className="group border-border bg-bg-card hover:border-accent/50 flex h-full flex-col gap-3 rounded-3xl border p-6 transition-colors"
              >
                <span className="font-big text-text-primary text-2xl font-black tracking-wide">
                  {p.name}
                </span>
                <span className="text-text-muted text-sm leading-relaxed">
                  {p.desc}
                </span>
                <span className="text-accent mt-auto inline-flex items-center gap-2 text-sm font-semibold">
                  Learn more
                  <ArrowRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </TransitionLink>
            </li>
          ))}
        </ul>

        <div className="mt-10 grid gap-8 lg:grid-cols-[2fr_1fr]">
          <div>
            <h3 className="font-accent text-text-muted mb-4 text-[10px] font-bold tracking-[0.3em] uppercase">
              SEO by industry
            </h3>
            <ul className="flex flex-wrap gap-2">
              {industries.map((p) => (
                <li key={p.slug}>
                  <TransitionLink href={seoPath(p.slug)} className={CHIP}>
                    {p.name}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-accent text-text-muted mb-4 text-[10px] font-bold tracking-[0.3em] uppercase">
              SEO by platform
            </h3>
            <ul className="flex flex-wrap gap-2">
              {platforms.map((p) => (
                <li key={p.slug}>
                  <TransitionLink href={seoPath(p.slug)} className={CHIP}>
                    {p.name}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10">
          <TransitionLink
            href={SEO_HUB_PATH}
            className="group bg-accent text-bg-primary inline-flex h-14 items-center gap-3 rounded-full px-8 text-[15px] font-bold whitespace-nowrap transition-all duration-300 hover:-translate-y-0.5"
          >
            View All SEO Services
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
