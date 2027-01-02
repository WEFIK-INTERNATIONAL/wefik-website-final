import { PageHero, Marquee } from "@/components/studio/ui";
import RatingsShowcase from "@/components/studio/RatingsShowcase";
import MsmeBadge from "@/components/ui/MsmeBadge";
import StartupIndiaBadge from "@/components/ui/StartupIndiaBadge";
import Mark from "@/components/studio/Mark";
import TransitionLink from "@/components/ui/TransitionLink";
import { SEO, officeLine, officeMapUrl } from "@/lib/seo";
import Partners from "@/components/studio/Partners";
import { ALL_ASSETS } from "@/lib/brand";
import { getT } from "@/i18n/server";
import { m } from "@/i18n/t";

const stats = [
  {
    value: 3,
    suffix: "+",
    label: m("agency.stats.years", "Years in the game"),
  },
  {
    value: 60,
    suffix: "+",
    label: m("agency.stats.projects", "Projects delivered"),
  },
  { value: 40, suffix: "+", label: m("agency.stats.clients", "Happy clients") },
  { value: 4, suffix: "", label: m("agency.stats.team", "Core team members") },
];

const values = [
  {
    title: m("agency.values.craft.title", "Craft over convenience"),
    body: m(
      "agency.values.craft.body",
      "We never take shortcuts. Every pixel, every line of code, every campaign beat is considered and deliberate."
    ),
  },
  {
    title: m("agency.values.bold.title", "Bold by design"),
    body: m(
      "agency.values.bold.body",
      "Safe is invisible. We push creative boundaries to make brands impossible to ignore."
    ),
  },
  {
    title: m("agency.values.partners.title", "Partners, not vendors"),
    body: m(
      "agency.values.partners.body",
      "Your goals become ours. We invest in outcomes, not just deliverables."
    ),
  },
  {
    title: m("agency.values.evolving.title", "Always evolving"),
    body: m(
      "agency.values.evolving.body",
      "Digital never stands still. Neither do we. We track, refine, and adapt relentlessly."
    ),
  },
];

const team = [
  {
    name: "Sk. Sahinur Islam",
    role: m("agency.team.role.founder", "Founder"),
    since: "2022",
  },
  {
    name: "Sandip Samanta",
    role: m("agency.team.role.cofounder", "Co-Founder"),
    since: "2022",
  },
  {
    name: "Supratik Sahis",
    role: m("agency.team.role.designer", "Head Designer"),
    since: "2023",
  },
  {
    name: "Parthiv Sarker",
    role: m("agency.team.role.developer", "Lead Developer"),
    since: "2023",
  },
];

const milestones = [
  {
    year: "2022",
    title: m("agency.story.founded.title", "Founded in Kolkata"),
    body: m(
      "agency.story.founded.body",
      "Wefik starts with two founders and one obsession: make things that actually work."
    ),
  },
  {
    year: "2023",
    title: m("agency.story.grows.title", "The team grows"),
    body: m(
      "agency.story.grows.body",
      "A head designer and a lead developer join, and the studio takes on brand, product and engineering work end to end."
    ),
  },
  {
    year: "Today",
    yearLabel: m("agency.story.today.year", "Today"),
    title: m("agency.story.today.title", "Websites, apps & brands"),
    body: m(
      "agency.story.today.body",
      "We design and build across web, product, branding and campaigns for clients across India."
    ),
  },
];

const capabilities = [
  m("agency.capabilities.webdesign", "Web Design"),
  m("agency.capabilities.webdev", "Web Development"),
  m("agency.capabilities.brand", "Brand Identity"),
  m("agency.capabilities.products", "Digital Products"),
  m("agency.capabilities.motion", "Motion Design"),
  m("agency.capabilities.content", "Content & Campaigns"),
  m("agency.capabilities.research", "UI/UX Research"),
  m("agency.capabilities.shopify", "Shopify & WordPress"),
];

const initials = (name) =>
  name
    .replace(/^Sk\.\s*/, "")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

export default function AgencyPage() {
  const t = getT();
  return (
    <main id="main">
      <PageHero
        eyebrow={t("agency.hero.eyebrow", "About Wefik")}
        title={t(
          "agency.hero.title",
          "A Kolkata studio that turns ideas into reality."
        )}
        text={t(
          "agency.hero.text",
          "We design and build websites, products, brands and campaigns for businesses across India."
        )}
      />

      <section className="wrap">
        <div className="stats" style={{ marginTop: 0 }}>
          {stats.map((s) => (
            <div key={s.label.key} className="rv">
              {s.value}
              {s.suffix}
              <small>{t(s.label.key, s.label.en)}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap sec">
        <p className="eyebrow">{t("agency.story.eyebrow", "Our story")}</p>
        <h2 className="mt-4 mb-8">
          {t("agency.story.title", "How we got here.")}
        </h2>
        <ol className="border-border border-t">
          {milestones.map((ms) => (
            <li
              key={ms.year}
              className="border-border rv grid gap-2 border-b py-6 md:grid-cols-[180px_1fr]"
            >
              <span className="brands-label">
                {ms.yearLabel ? t(ms.yearLabel.key, ms.yearLabel.en) : ms.year}
              </span>
              <div>
                <h3 className="mb-2">{t(ms.title.key, ms.title.en)}</h3>
                <p className="lead">{t(ms.body.key, ms.body.en)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="panel on-dark">
        <div className="wrap">
          <p className="eyebrow">{t("agency.values.eyebrow", "Values")}</p>
          <h2>{t("agency.values.title", "What we care about.")}</h2>
          <ul className="tiles">
            {values.map((v, i) => (
              <li key={v.title.key} className="tile rv">
                <b>{String(i + 1).padStart(2, "0")}</b>
                <h3>{t(v.title.key, v.title.en)}</h3>
                <p>{t(v.body.key, v.body.en)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap sec">
        <div className="mb-8 flex items-center justify-between gap-6">
          <div>
            <p className="eyebrow">{t("agency.team.eyebrow", "Team")}</p>
            <h2 className="mt-4">
              {t("agency.team.title", "The people you work with.")}
            </h2>
          </div>
          <Mark size={120} />
        </div>
        <ul className="tiles">
          {team.map((p) => (
            <li key={p.name} className="tile rv">
              <b>{t("agency.team.since", "Since {year}", { year: p.since })}</b>
              <h3>{p.name}</h3>
              <p>{t(p.role.key, p.role.en)}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          {SEO.offices.map((o) => (
            <a
              key={o.label}
              href={officeMapUrl(o)}
              target="_blank"
              rel="noopener noreferrer"
              className="more"
              style={{ display: "flex" }}
            >
              {o.label}: {officeLine(o)}
            </a>
          ))}
          <TransitionLink href="/careers" className="more accent">
            {t("agency.team.join", "Join the team →")}
          </TransitionLink>
        </div>
        <MsmeBadge className="mt-10" />
        <StartupIndiaBadge className="mt-4" />
      </section>

      <RatingsShowcase />

      <Partners />

      <section className="wrap sec pt-sec" aria-labelledby="press-title">
        <div className="ag-press">
          <div>
            <p className="eyebrow">
              {t("agency.press.eyebrow", "Brand and press")}
            </p>
            <h2 className="mt-4" id="press-title">
              {t("agency.press.title", "Our logos, free to use.")}
            </h2>
            <p className="lead mt-3">
              {t(
                "agency.press.text",
                "Writing about Wefik, listing us in a directory, or putting our mark on a partner page? The asset library has every official WEFIK logo as SVG and PNG, the 3D mark, ready-made banners, our colour codes and the rules for using them — {n} files in all, or the lot as one download.",
                { n: ALL_ASSETS.length }
              )}
            </p>
            <ul className="ag-press-list">
              <li>
                {t(
                  "agency.press.list.logos",
                  "Logo, wordmark and 3D mark — SVG, PNG and WebP"
                )}
              </li>
              <li>
                {t(
                  "agency.press.list.banners",
                  "Banners for link previews, social headers and avatars"
                )}
              </li>
              <li>
                {t(
                  "agency.press.list.colours",
                  "Brand colours as hex, RGB, HSL and CMYK"
                )}
              </li>
              <li>
                {t(
                  "agency.press.list.rules",
                  "What you may and may not do with the mark"
                )}
              </li>
            </ul>
            <TransitionLink href="/legal/brand-assets" className="more accent">
              {t("agency.press.open", "Open the asset library →")}
            </TransitionLink>
          </div>
          <TransitionLink
            href="/legal/brand-assets"
            className="ag-press-art"
            aria-label={t(
              "agency.press.aria",
              "Open the WEFIK brand and asset library"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/wefik-logo-stacked-light.svg"
              alt={t(
                "agency.press.alt",
                "The WEFIK logo: the two-tone green W mark above the wefik wordmark"
              )}
              width="320"
              height="275"
              loading="lazy"
            />
            <span>{t("agency.press.library", "Open the library")}</span>
          </TransitionLink>
        </div>
      </section>

      <div className="wrap" style={{ paddingBottom: 72 }}>
        <Marquee className="tools">
          {capabilities.map((c) => (
            <span key={c.key}>{t(c.key, c.en)}</span>
          ))}
        </Marquee>
      </div>
    </main>
  );
}
