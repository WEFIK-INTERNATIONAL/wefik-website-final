import { ArrowRight } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import { SectionHead } from "@/components/studio/ui";
import SeoFold from "./SeoFold";
import {
  SEO_HUB_PATH,
  SEO_PAGES,
  seoPagesInGroup,
  seoPath,
} from "@/lib/seo-pages";

const FEATURED = ["local-seo", "technical-seo", "ai-rankings", "ecommerce-seo"];
const GROUPS = [
  ["SEO by industry", "industry"],
  ["SEO by platform", "platform"],
];

// A short way into the SEO pages: four featured, the rest folded away. Folded
// links stay in the HTML, so search engines still find every page.
export default function SeoDirectory({ className = "" }) {
  const featured = FEATURED.map((s) => SEO_PAGES.find((p) => p.slug === s));

  return (
    <section className={`wrap sec ${className}`} aria-label="SEO services">
      <SectionHead
        eyebrow="SEO Services"
        title={
          <>
            SEO built for <span className="seo-accent">your industry.</span>
          </>
        }
        text={`${SEO_PAGES.length} SEO services, for your industry or your platform.`}
        href={SEO_HUB_PATH}
        link="View all SEO services"
      />

      <ul className="seo-top">
        {featured.map((p) => (
          <li key={p.slug}>
            <TransitionLink href={seoPath(p.slug)} className="seo-card">
              <span>{p.name}</span>
              <ArrowRight size={18} aria-hidden="true" />
            </TransitionLink>
          </li>
        ))}
      </ul>

      {GROUPS.map(([label, group]) => (
        <SeoFold
          key={group}
          label={label}
          links={seoPagesInGroup(group).map((p) => ({
            name: p.name,
            href: seoPath(p.slug),
          }))}
        />
      ))}
    </section>
  );
}
