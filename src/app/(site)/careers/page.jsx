import React from "react";
import { alternatesFor } from "@/i18n/metadata";
import { getOpenJobs } from "@/sanity/lib/queries";
import { SEO, canonical } from "@/lib/seo";
import JobList from "@/components/careers/JobList";
import RatingsRow from "@/components/ui/RatingsRow";
import { SectionHead } from "@/components/studio/ui";
import { getT } from "@/i18n/server";
import { m } from "@/i18n/t";
import {
  ArrowDown,
  BookOpen,
  Briefcase,
  Coffee,
  Globe,
  Heart,
  MapPin,
  Monitor,
  Shield,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";

export const metadata = {
  title: "Careers — Join the Wefik Team",
  description:
    "Open roles at WEFIK, a digital agency in Kolkata. Join us to build websites, brands and digital products for clients across India.",
  keywords: [
    "wefik jobs",
    "digital agency jobs Kolkata",
    "web designer jobs India",
    "web developer jobs Kolkata",
    "UI UX designer jobs India",
    "branding jobs India",
    "digital marketing jobs Kolkata",
  ],
  alternates: alternatesFor("/careers"),
  openGraph: {
    type: "website",
    url: canonical("/careers"),
    title: `Careers | ${SEO.siteName}`,
    description:
      "Join Wefik — Kolkata's digital agency. Explore open roles and help shape the future of digital experiences in India.",
    images: [
      {
        url: "/opengraph-image.jpg",
        width: 1200,
        height: 630,
        alt: "Careers at WEFIK",
      },
    ],
  },
};

// Role chips floating round the Wefik badge (positions are % of the card).
const ROLES = [
  { label: m("careers.roles.designer", "Designer"), x: 30, y: 14 },
  { label: m("careers.roles.developer", "Developer"), x: 76, y: 28 },
  { label: m("careers.roles.strategist", "Strategist"), x: 70, y: 76 },
  { label: m("careers.roles.motion", "Motion Artist"), x: 28, y: 82 },
  { label: m("careers.roles.marketer", "Marketer"), x: 20, y: 40 },
];

const CULTURE = [
  {
    tone: "is-lime",
    icon: Globe,
    title: m("careers.culture.remote.title", "Remote first"),
    body: m(
      "careers.culture.remote.body",
      "Work from anywhere. We believe in talent, not time zones. Rooted in Kolkata, we work with clients and teammates wherever they are."
    ),
  },
  {
    tone: "is-cyan",
    icon: BookOpen,
    title: m("careers.culture.growth.title", "Growth mindset"),
    body: m(
      "careers.culture.growth.body",
      "Continuous learning with a dedicated budget for courses and workshops. We invest in the person, not just the professional."
    ),
  },
  {
    tone: "is-rose",
    icon: Zap,
    title: m("careers.culture.bold.title", "Bold ideas"),
    body: m(
      "careers.culture.bold.body",
      "No hierarchy when it comes to creativity. We value the best answer, wherever it comes from."
    ),
  },
];

export default async function CareersPage() {
  const t = getT();
  const jobs = await getOpenJobs();
  const hasRoles = jobs.length > 0;

  const careersPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SEO.domain}/careers/#webpage`,
    url: canonical("/careers"),
    name: `Careers | ${SEO.siteName}`,
    description: "Open roles at Wefik — Kolkata's digital agency.",
    isPartOf: { "@id": `${SEO.domain}/#website` },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SEO.domain },
        {
          "@type": "ListItem",
          position: 2,
          name: "Careers",
          item: canonical("/careers"),
        },
      ],
    },
  };

  // tone and width make a mixed grid instead of six identical tiles
  const perks = [
    {
      title: t("careers.perks.health.title", "Health & wellness"),
      body: t(
        "careers.perks.health.body",
        "Comprehensive premium health coverage for you and your family."
      ),
      icon: Heart,
      tone: "is-deep",
      wide: true,
    },
    {
      title: t("careers.perks.learning.title", "Learning budget"),
      body: t(
        "careers.perks.learning.body",
        "Annual stipend for courses, conferences, and certifications."
      ),
      icon: TrendingUp,
      tone: "is-cyan",
    },
    {
      title: t("careers.perks.flexible.title", "Flexible hours"),
      body: t(
        "careers.perks.flexible.body",
        "Results-driven culture. Work when you are most productive."
      ),
      icon: Coffee,
      tone: "is-rose",
    },
    {
      title: t("careers.perks.tech.title", "Tech setup"),
      body: t(
        "careers.perks.tech.body",
        "We provide $3k for your ideal home office and latest gear."
      ),
      icon: Monitor,
      tone: "is-ink",
      big: "$3k",
    },
    {
      title: t("careers.perks.success.title", "Success sharing"),
      body: t(
        "careers.perks.success.body",
        "Quarterly bonuses tied to company milestones and growth."
      ),
      icon: Target,
      tone: "is-lime",
    },
    {
      title: t("careers.perks.insurance.title", "Insurance"),
      body: t(
        "careers.perks.insurance.body",
        "Full dental, vision, and life insurance coverage globally."
      ),
      icon: Shield,
      tone: "is-plain",
      wide: true,
    },
  ];

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(careersPageSchema) }}
      />

      <header className="wrap page-hero cr-hero">
        <div>
          <p className="eyebrow">
            {t("careers.hero.eyebrow", "Careers at Wefik")}
          </p>
          <h1>
            {t("careers.hero.titleStart", "Build the")}{" "}
            <span className="prod-accent">
              {t("careers.hero.titleAccent", "future")}
            </span>{" "}
            {t("careers.hero.titleEnd", "with us.")}
          </h1>
          <p className="lead">
            {t(
              "careers.hero.lead",
              "We're looking for bold thinkers and creative problem solvers to help shape what's next on the web, for brands and for each other."
            )}
          </p>
          <div className="cr-actions">
            <a className="ct-btn is-dark" href="#open-roles">
              {t("careers.hero.seeRoles", "See open roles")}
              {hasRoles && <b>{jobs.length}</b>}
              <i aria-hidden="true">
                <ArrowDown size={16} />
              </i>
            </a>
            <a className="more" href="#culture">
              {t("careers.hero.life", "Life at Wefik")}
            </a>
          </div>
          <ul className="cr-facts">
            <li>
              <Globe size={15} aria-hidden="true" />{" "}
              {t("careers.facts.remote", "Remote-first")}
            </li>
            <li>
              <MapPin size={15} aria-hidden="true" />{" "}
              {t("careers.facts.kolkata", "Rooted in Kolkata")}
            </li>
            <li>
              <Briefcase size={15} aria-hidden="true" />
              {hasRoles
                ? jobs.length === 1
                  ? t("careers.facts.openRole", "{n} open role", {
                      n: jobs.length,
                    })
                  : t("careers.facts.openRoles", "{n} open roles", {
                      n: jobs.length,
                    })
                : t("careers.facts.noOpenings", "No openings right now")}
            </li>
          </ul>
          <div className="mt-8">
            <p className="text-text-subtle mb-3 text-sm">
              {t("careers.hero.rated", "Rated by our clients and our team")}
            </p>
            <RatingsRow />
          </div>
        </div>

        <div className="cr-orbit" aria-hidden="true">
          <span className="ct-glow" />
          <span className="cr-ring cr-ring--a" />
          <span className="cr-ring cr-ring--b" />
          <span className="cr-core">
            <b>WEFIK</b>
            <small>{t("careers.orbit.team", "Team")}</small>
          </span>
          {ROLES.map((r, i) => (
            <span
              key={r.label.key}
              className="cr-chip"
              style={{
                left: `${r.x}%`,
                top: `${r.y}%`,
                animationDelay: `${i * 0.5}s`,
              }}
            >
              {t(r.label.key, r.label.en)}
            </span>
          ))}
          <span className="cr-chip is-seat" style={{ left: "78%", top: "54%" }}>
            {t("careers.orbit.seat", "Your seat?")}
          </span>
        </div>
      </header>

      <section
        className="wrap sec"
        id="culture"
        aria-label={t("careers.culture.aria", "Culture")}
      >
        <SectionHead
          eyebrow={t("careers.culture.eyebrow", "How we work")}
          title={t("careers.culture.title", "Culture at Wefik.")}
          text={t(
            "careers.culture.text",
            "We're building a place where creativity thrives and everyone is empowered to do their best work."
          )}
        />
        <ul className="cr-culture">
          {CULTURE.map((c, i) => (
            <li key={c.title.key} className={`ct-card ${c.tone} rv`}>
              <span className="ct-glow" aria-hidden="true" />
              <span className="ct-ico" aria-hidden="true">
                <c.icon size={22} />
              </span>
              <span className="cr-num" aria-hidden="true">
                0{i + 1}
              </span>
              <h3>{t(c.title.key, c.title.en)}</h3>
              <p>{t(c.body.key, c.body.en)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section
        className="wrap sec scroll-mt-24"
        id="open-roles"
        aria-label={t("careers.roles.aria", "Open roles")}
      >
        <SectionHead
          eyebrow={t("careers.roles.eyebrow", "Open positions")}
          title={
            hasRoles
              ? t("careers.roles.titleCount", "{n} ways to join us.", {
                  n: jobs.length,
                })
              : t("careers.roles.title", "Join us.")
          }
          text={t(
            "careers.roles.text",
            "Every role is a small team, real clients and real products."
          )}
        />
        <JobList jobs={jobs} />
      </section>

      <section
        className="wrap sec"
        aria-label={t("careers.perks.aria", "Perks")}
      >
        <SectionHead
          eyebrow={t("careers.perks.eyebrow", "The benefits")}
          title={t("careers.perks.title", "Perks of joining.")}
          text={t(
            "careers.perks.text",
            "The things that let you do your best work and take care of yourself while you do it."
          )}
        />
        <ul className="cr-bento">
          {perks.map((perk) => (
            <li
              key={perk.title}
              className={`ct-card ${perk.tone} rv${perk.wide ? " is-wide" : ""}`}
            >
              <span className="ct-glow" aria-hidden="true" />
              <perk.icon className="cr-bg-ico" size={150} aria-hidden="true" />
              <span className="ct-ico" aria-hidden="true">
                <perk.icon size={22} />
              </span>
              {perk.big && <span className="cr-big">{perk.big}</span>}
              <h3>{perk.title}</h3>
              <p>{perk.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
