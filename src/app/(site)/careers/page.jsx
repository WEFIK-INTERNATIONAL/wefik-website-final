import React from "react";
import { alternatesFor } from "@/i18n/metadata";
import { getOpenJobs } from "@/sanity/lib/queries";
import { SEO, canonical } from "@/lib/seo";
import JobList from "@/components/careers/JobList";
import RatingsRow from "@/components/ui/RatingsRow";
import { SectionHead } from "@/components/studio/ui";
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
  { label: "Designer", x: 30, y: 14 },
  { label: "Developer", x: 76, y: 28 },
  { label: "Strategist", x: 70, y: 76 },
  { label: "Motion Artist", x: 28, y: 82 },
  { label: "Marketer", x: 20, y: 40 },
];

const CULTURE = [
  {
    tone: "is-lime",
    icon: Globe,
    title: "Remote first",
    body: "Work from anywhere. We believe in talent, not time zones. Rooted in Kolkata, we work with clients and teammates wherever they are.",
  },
  {
    tone: "is-cyan",
    icon: BookOpen,
    title: "Growth mindset",
    body: "Continuous learning with a dedicated budget for courses and workshops. We invest in the person, not just the professional.",
  },
  {
    tone: "is-rose",
    icon: Zap,
    title: "Bold ideas",
    body: "No hierarchy when it comes to creativity. We value the best answer, wherever it comes from.",
  },
];

export default async function CareersPage() {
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
      title: "Health & wellness",
      body: "Comprehensive premium health coverage for you and your family.",
      icon: Heart,
      tone: "is-deep",
      wide: true,
    },
    {
      title: "Learning budget",
      body: "Annual stipend for courses, conferences, and certifications.",
      icon: TrendingUp,
      tone: "is-cyan",
    },
    {
      title: "Flexible hours",
      body: "Results-driven culture. Work when you are most productive.",
      icon: Coffee,
      tone: "is-rose",
    },
    {
      title: "Tech setup",
      body: "We provide $3k for your ideal home office and latest gear.",
      icon: Monitor,
      tone: "is-ink",
      big: "$3k",
    },
    {
      title: "Success sharing",
      body: "Quarterly bonuses tied to company milestones and growth.",
      icon: Target,
      tone: "is-lime",
    },
    {
      title: "Insurance",
      body: "Full dental, vision, and life insurance coverage globally.",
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
          <p className="eyebrow">Careers at Wefik</p>
          <h1>
            Build the <span className="prod-accent">future</span> with us.
          </h1>
          <p className="lead">
            We&apos;re looking for bold thinkers and creative problem solvers to
            help shape what&apos;s next on the web, for brands and for each
            other.
          </p>
          <div className="cr-actions">
            <a className="ct-btn is-dark" href="#open-roles">
              See open roles
              {hasRoles && <b>{jobs.length}</b>}
              <i aria-hidden="true">
                <ArrowDown size={16} />
              </i>
            </a>
            <a className="more" href="#culture">
              Life at Wefik
            </a>
          </div>
          <ul className="cr-facts">
            <li>
              <Globe size={15} aria-hidden="true" /> Remote-first
            </li>
            <li>
              <MapPin size={15} aria-hidden="true" /> Rooted in Kolkata
            </li>
            <li>
              <Briefcase size={15} aria-hidden="true" />
              {hasRoles
                ? `${jobs.length} open ${jobs.length === 1 ? "role" : "roles"}`
                : "No openings right now"}
            </li>
          </ul>
          <div className="mt-8">
            <p className="text-text-subtle mb-3 text-sm">
              Rated by our clients and our team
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
            <small>Team</small>
          </span>
          {ROLES.map((r, i) => (
            <span
              key={r.label}
              className="cr-chip"
              style={{
                left: `${r.x}%`,
                top: `${r.y}%`,
                animationDelay: `${i * 0.5}s`,
              }}
            >
              {r.label}
            </span>
          ))}
          <span className="cr-chip is-seat" style={{ left: "78%", top: "54%" }}>
            Your seat?
          </span>
        </div>
      </header>

      <section className="wrap sec" id="culture" aria-label="Culture">
        <SectionHead
          eyebrow="How we work"
          title="Culture at Wefik."
          text="We're building a place where creativity thrives and everyone is empowered to do their best work."
        />
        <ul className="cr-culture">
          {CULTURE.map((c, i) => (
            <li key={c.title} className={`ct-card ${c.tone} rv`}>
              <span className="ct-glow" aria-hidden="true" />
              <span className="ct-ico" aria-hidden="true">
                <c.icon size={22} />
              </span>
              <span className="cr-num" aria-hidden="true">
                0{i + 1}
              </span>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section
        className="wrap sec scroll-mt-24"
        id="open-roles"
        aria-label="Open roles"
      >
        <SectionHead
          eyebrow="Open positions"
          title={hasRoles ? `${jobs.length} ways to join us.` : "Join us."}
          text="Every role is a small team, real clients and real products."
        />
        <JobList jobs={jobs} />
      </section>

      <section className="wrap sec" aria-label="Perks">
        <SectionHead
          eyebrow="The benefits"
          title="Perks of joining."
          text="The things that let you do your best work and take care of yourself while you do it."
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
