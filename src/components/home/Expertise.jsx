"use client";

import React, { useRef } from "react";
import TransitionLink from "@/components/ui/TransitionLink";
import {
  Monitor,
  Smartphone,
  Code2,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import Tag from "../ui/Tag";
import { SERVICES } from "@/lib/services";

// Featured service (website maintenance) first, spanning a full row.
const SERVICE_GRID = [...SERVICES].sort(
  (a, b) => Number(!!b.featured) - Number(!!a.featured)
);

// Card points that have a dedicated service page.
const POINT_LINKS = {
  "Bespoke Visual Identity": "/expertise/branding",
  "Conversion-Focused UX/UI": "/expertise/ui-ux-design",
  "Shopify & Headless Solutions": "/expertise/shopify-development",
};

const PointLabel = ({ point }) =>
  POINT_LINKS[point] ? (
    <TransitionLink
      href={POINT_LINKS[point]}
      className="underline decoration-current/40 underline-offset-4 hover:decoration-current"
    >
      {point}
    </TransitionLink>
  ) : (
    point
  );

const expertiseData = [
  {
    title: "Web Design",
    description:
      "Crafting digital experiences that bridge the gap between aesthetics and functionality. We create websites that leave a lasting impression.",
    points: [
      "Bespoke Visual Identity",
      "Conversion-Focused UX/UI",
      "High-Performance Architecture",
    ],
    icon: Monitor,
    variant: "neutral",
    link: "/expertise/web-design",
    gradient: "from-blue-500/10 to-purple-500/10",
  },
  {
    title: "Digital Products",
    description:
      "From complex SaaS platforms to intuitive mobile apps, we design products that solve real problems and scale with your user base.",
    points: [
      "User-Centric Research",
      "Rapid Prototyping",
      "Scalable Design Systems",
    ],
    icon: Smartphone,
    variant: "vibrant",
    link: "/expertise/web-app-development",
    gradient: "from-accent/20 to-accent-bright/10",
  },
  {
    title: "Development",
    description:
      "Building robust, future-proof solutions using cutting-edge technology. Our code is as clean as our designs.",
    points: [
      "Next.js & React Mastery",
      "Shopify & Headless Solutions",
      "Seamless API Integrations",
    ],
    icon: Code2,
    variant: "neutral",
    link: "/expertise/web-development",
    gradient: "from-emerald-500/10 to-teal-500/10",
  },
];

const ExpertiseCard = ({ item, setCardRef, index }) => {
  const isVibrant = item.variant === "vibrant";
  const neutralText = isVibrant ? "text-black" : "text-text-primary";
  const neutralMuted = isVibrant ? "text-black/70" : "text-text-muted";
  // "Service 0X" labels: vibrant cards keep the previous black/70 at 60%;
  // neutral cards use the contrast-safe label token.
  const neutralLabel = isVibrant
    ? "text-black/70 opacity-60"
    : "text-text-label";
  const neutralBg = isVibrant ? "bg-black/10" : "bg-accent/10";
  const neutralIcon = isVibrant ? "text-black" : "text-accent";
  const neutralBorder = isVibrant ? "border-black/10" : "border-border";

  return (
    <div
      ref={setCardRef}
      className={`absolute inset-0 overflow-hidden border ${
        isVibrant
          ? "bg-accent-bright border-white/20 shadow-[0_40px_100px_-20px_rgba(163,230,53,0.4)]"
          : "bg-bg-card border-border shadow-[0_20px_60px_-10px_rgba(0,0,0,0.1)]"
      }`}
      style={{ borderRadius: "clamp(1rem, 2.5vw, 2rem)" }}
    >
      <div
        className={`pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-linear-to-br opacity-20 blur-3xl ${item.gradient}`}
      />

      <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8 md:p-10 lg:hidden">
        <div className="flex items-center gap-3">
          <div
            className={`inline-flex shrink-0 items-center justify-center rounded-xl p-2.5 ${neutralBg}`}
          >
            <item.icon size={22} className={neutralIcon} strokeWidth={1.5} />
          </div>
          <span
            className={`font-accent text-[0.65rem] font-bold tracking-[0.3em] uppercase sm:text-[0.7rem] ${neutralLabel}`}
          >
            Service 0{index + 1}
          </span>
          <TransitionLink
            href={item.link}
            aria-label={`Explore ${item.title}`}
            className={`ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
              isVibrant ? "bg-black text-white" : "bg-accent text-bg-primary"
            }`}
          >
            <ArrowRight size={18} />
          </TransitionLink>
        </div>

        <TransitionLink
          href={item.link}
          className={`font-big block leading-[0.88] font-black tracking-tight uppercase ${neutralText}`}
          style={{ fontSize: "clamp(2.8rem, 11vw, 4.5rem)" }}
        >
          {item.title}
        </TransitionLink>

        <div className="flex flex-col gap-3 sm:gap-4">
          <p
            className={`font-body leading-snug ${isVibrant ? "text-black/80" : "text-text-muted"}`}
            style={{ fontSize: "clamp(0.875rem, 2.4vw, 1rem)" }}
          >
            {item.description}
          </p>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            {item.points.map((point, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <div
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${neutralBg}`}
                >
                  <CheckCircle2
                    size={10}
                    className={neutralIcon}
                    strokeWidth={2.5}
                  />
                </div>
                <span
                  className={`font-accent leading-tight font-semibold tracking-wider uppercase ${neutralText}`}
                  style={{ fontSize: "clamp(0.6rem, 1.6vw, 0.72rem)" }}
                >
                  <PointLabel point={point} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-10 hidden h-full lg:grid lg:grid-cols-[1fr_1.25fr] lg:p-12 xl:p-16 2xl:p-20">
        <div
          className={`flex flex-col justify-between border-r pr-10 xl:pr-14 ${neutralBorder}`}
        >
          <div
            className={`inline-flex w-fit items-center justify-center rounded-2xl p-4 xl:p-5 ${neutralBg}`}
          >
            <item.icon
              className={neutralIcon}
              strokeWidth={1.5}
              style={{
                width: "clamp(28px, 2.5vw, 44px)",
                height: "clamp(28px, 2.5vw, 44px)",
              }}
            />
          </div>

          <div className="flex flex-col gap-3">
            <span
              className={`font-accent font-bold tracking-[0.4em] uppercase ${neutralLabel}`}
              style={{ fontSize: "clamp(0.65rem, 0.7vw, 0.75rem)" }}
            >
              Service 0{index + 1}
            </span>
            <div
              className={`font-big leading-none font-black tracking-tight uppercase ${neutralText}`}
              style={{ fontSize: "clamp(2.8rem, 4.5vw, 5.5rem)" }}
            >
              {item.title}
            </div>
          </div>

          <TransitionLink
            href={item.link}
            className={`group inline-flex w-fit items-center gap-4 rounded-full px-7 py-4 text-[0.7rem] font-bold tracking-[0.25em] uppercase transition-all duration-300 hover:gap-6 ${
              isVibrant
                ? "bg-black text-white hover:bg-black/85"
                : "bg-accent hover:bg-accent-hover text-bg-primary"
            }`}
          >
            <span>Explore {item.title}</span>
            <ArrowRight
              size={14}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </TransitionLink>
        </div>

        <div className="flex flex-col justify-center gap-6 pl-10 xl:pl-14">
          <p
            className={`font-body leading-snug ${isVibrant ? "text-black/85" : "text-text-muted"}`}
            style={{ fontSize: "clamp(1rem, 1.5vw, 1.5rem)" }}
          >
            {item.description}
          </p>

          <div className="flex flex-col gap-4">
            {item.points.map((point, idx) => (
              <div key={idx} className="group flex items-center gap-3">
                <div
                  className={`flex shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110 ${neutralBg}`}
                  style={{
                    width: "clamp(26px, 2vw, 34px)",
                    height: "clamp(26px, 2vw, 34px)",
                  }}
                >
                  <CheckCircle2
                    className={neutralIcon}
                    strokeWidth={2}
                    style={{
                      width: "clamp(12px, 1vw, 15px)",
                      height: "clamp(12px, 1vw, 15px)",
                    }}
                  />
                </div>
                <span
                  className={`font-accent font-semibold tracking-wider uppercase ${neutralText}`}
                  style={{ fontSize: "clamp(0.7rem, 0.85vw, 0.85rem)" }}
                >
                  <PointLabel point={point} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function Expertise() {
  const sectionRef = useRef(null);
  const cardRefs = useRef([]);

  useGSAP(
    () => {
      const cards = cardRefs.current.filter(Boolean);
      if (!cards.length) return;

      gsap.set(cards[0], { yPercent: 0, scale: 1 });
      cards.slice(1).forEach((card) => {
        gsap.set(card, { yPercent: 110, scale: 1 });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          pin: true,
          scrub: true,
          start: "top top",
          end: () => `+=${(cards.length - 1) * window.innerHeight}`,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });

      cards.forEach((card, i) => {
        if (i === 0) return;
        const prev = cards[i - 1];
        const pos = i - 1;
        tl.to(card, { yPercent: 0, ease: "none", duration: 1 }, pos);
        tl.to(prev, { scale: 0.94, ease: "none", duration: 0.8 }, pos + 0.2);
      });
    },
    { scope: sectionRef }
  );

  return (
    <>
      <section className="bg-bg-primary w-full px-6 pt-24 pb-16 md:pt-32 md:pb-24">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="space-y-4 md:space-y-6">
            <Tag>Capabilities</Tag>
            <h2 className="text-text-primary text-5xl leading-[0.9] font-black tracking-tighter uppercase sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl">
              Defining the <br />
              Future of{" "}
              <span className="text-accent font-accent font-light lowercase italic">
                design
              </span>
            </h2>
          </div>
          <div className="flex items-center gap-6 md:flex-col md:items-end md:gap-8 lg:flex-row lg:items-center">
            <p className="text-text-muted max-w-xs text-sm leading-relaxed md:text-right md:text-base lg:text-left">
              We merge creativity with technical precision to build digital
              products that move the needle.
            </p>
            <TransitionLink
              href="/expertise"
              aria-label="View all services"
              className="group relative flex h-28 w-28 shrink-0 items-center justify-center md:h-36 md:w-36"
            >
              <svg
                viewBox="0 0 200 200"
                className="text-text-primary absolute inset-0 h-full w-full animate-[spin_14s_linear_infinite] motion-reduce:animate-none"
                aria-hidden="true"
              >
                <defs>
                  <path
                    id="expertise-badge-circle"
                    d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"
                  />
                </defs>
                <text
                  fill="currentColor"
                  style={{ fontSize: "16px", fontWeight: 700 }}
                >
                  <textPath
                    href="#expertise-badge-circle"
                    textLength="486"
                    lengthAdjust="spacing"
                  >
                    VIEW ALL SERVICES ✶ VIEW ALL SERVICES ✶
                  </textPath>
                </text>
              </svg>
              <span className="bg-accent text-bg-primary flex h-12 w-12 items-center justify-center rounded-full transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-45 md:h-16 md:w-16">
                <ArrowRight size={22} />
              </span>
            </TransitionLink>
          </div>
        </div>
      </section>

      <section
        ref={sectionRef}
        className="bg-bg-primary relative h-screen w-full overflow-hidden"
      >
        <div
          className="absolute inset-x-3 overflow-hidden md:inset-x-[8vw] lg:inset-x-[12vw]"
          style={{
            top: "clamp(3rem, 12vh, 8rem)",
            bottom: "clamp(3rem, 12vh, 8rem)",
          }}
        >
          {expertiseData.map((item, index) => (
            <ExpertiseCard
              key={item.title}
              item={item}
              index={index}
              setCardRef={(el) => (cardRefs.current[index] = el)}
            />
          ))}
        </div>
      </section>

      <section className="bg-bg-primary w-full px-6 pb-24 md:pb-32">
        <div className="mx-auto max-w-7xl">
          <h3 className="font-accent text-text-muted mb-6 text-[10px] font-bold tracking-[0.38em] uppercase">
            All services
          </h3>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICE_GRID.map((s) => (
              <li
                key={s.slug}
                className={s.featured ? "sm:col-span-2 lg:col-span-4" : ""}
              >
                <TransitionLink
                  href={`/expertise/${s.slug}`}
                  className={`group flex h-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 transition-colors ${s.featured ? "border-accent/50 bg-accent/10 hover:border-accent" : "border-border bg-bg-card hover:border-accent/40"}`}
                >
                  <span className="text-text-primary font-semibold">
                    {s.name}
                    {s.featured && (
                      <span className="text-text-muted block text-sm font-normal">
                        Best value, most affordable
                      </span>
                    )}
                  </span>
                  <ArrowRight
                    size={16}
                    className="text-accent shrink-0 transition-transform group-hover:translate-x-1"
                  />
                </TransitionLink>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
