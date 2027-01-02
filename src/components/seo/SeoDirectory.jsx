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
import { getT } from "@/i18n/server";
import { m } from "@/i18n/t";

const FEATURED = ["local-seo", "technical-seo", "ai-rankings", "ecommerce-seo"];
const GROUPS = [
  [m("common.seo_dir.by_industry", "SEO by industry"), "industry"],
  [m("common.seo_dir.by_platform", "SEO by platform"), "platform"],
];

// A short way into the SEO pages: four featured, the rest folded away. Folded
// links stay in the HTML, so search engines still find every page.
export default function SeoDirectory({ className = "" }) {
  const t = getT();
  const featured = FEATURED.map((s) => SEO_PAGES.find((p) => p.slug === s));

  return (
    <section
      className={`wrap sec ${className}`}
      aria-label={t("common.seo_dir.aria", "SEO services")}
    >
      <SectionHead
        eyebrow={t("common.seo_dir.eyebrow", "SEO Services")}
        title={
          <>
            {t("common.seo_dir.title_start", "SEO built for")}{" "}
            <span className="seo-accent">
              {t("common.seo_dir.title_accent", "your industry.")}
            </span>
          </>
        }
        text={t(
          "common.seo_dir.text",
          "{n} SEO services, for your industry or your platform.",
          { n: SEO_PAGES.length }
        )}
        href={SEO_HUB_PATH}
        link={t("common.seo_dir.link", "View all SEO services")}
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
          label={t(label.key, label.en)}
          links={seoPagesInGroup(group).map((p) => ({
            name: p.name,
            href: seoPath(p.slug),
          }))}
        />
      ))}
    </section>
  );
}
