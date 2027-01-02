"use client";
// Originkit hero-38, adapted for Wefik: the layout and particle tree are the
// component's; the demo brand, its own navigation and script were replaced.
import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import TransitionLink from "@/components/ui/TransitionLink";
import Magnetic from "@/components/studio/Magnetic";
import { Cta, More } from "@/components/studio/ui";
import { Typed } from "@/components/studio/Effects";
import { PINNED } from "@/components/studio/Closer";
import { useT } from "@/i18n/client";
import { m } from "@/i18n/t";

// Only wide screens with a mouse run the particles, so only they download that code.
const ParticleSimulation = dynamic(
  () => import("@/components/originkit/ui/hero-38/particle-simulation"),
  { ssr: false }
);

const ART = "/originkit/hero-38/tree.webp";
const ART_SMALL = "/originkit/hero-38/tree-m.webp";
const WORDS = "reality.|launch.|growth.";
const STATS = [
  {
    value: "50+",
    text: m(
      "client.home.hero.stat1",
      "projects delivered across web, product and brand."
    ),
    href: "/works",
    label: m("client.home.hero.stat1.link", "See our work"),
  },
  {
    value: "30+",
    text: m(
      "client.home.hero.stat2",
      "clients we have designed and built for."
    ),
    href: "/agency",
    label: m("client.home.hero.stat2.link", "About Wefik"),
  },
];

export function SectionHero() {
  const { t } = useT();
  const words = t("client.home.hero.words", WORDS).split("|");
  // The particle field needs a large canvas and a mouse, and never stops moving:
  // small or touch screens and reduced motion get the still image instead.
  const [live, setLive] = useState(false);
  // Building the particles takes a moment; the still image covers that gap.
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const desktop = window.matchMedia(PINNED);
    const sync = () => {
      setLive(desktop.matches);
      setDrawn(false);
    };
    sync();
    desktop.addEventListener("change", sync);
    return () => desktop.removeEventListener("change", sync);
  }, []);

  return (
    <section className="hero-38">
      <div className="ghost-word" aria-hidden="true">
        wefik
      </div>

      <div className="visual" aria-hidden="true">
        {!drawn && (
          <img
            className="visual__still"
            src={ART}
            srcSet={`${ART_SMALL} 1100w, ${ART} 1651w`}
            sizes="100vw"
            width={1651}
            height={484}
            alt=""
            fetchPriority="high"
          />
        )}
        {live && (
          <div className={drawn ? "visual__sim" : "visual__sim is-building"}>
            <ParticleSimulation
              portraitImage={ART}
              background="transparent"
              density={50}
              dotSize={30}
              hover={{ reach: 30, lift: 51, damping: 58 }}
              onReady={() => setDrawn(true)}
              style={{
                width: "100%",
                height: "100%",
                minWidth: 0,
                minHeight: 0,
              }}
            />
          </div>
        )}
      </div>

      <div className="bottom-layout">
        <div>
          <h1>
            <span className="sr-only">
              {t(
                "client.home.hero.sr",
                "Wefik, web design and development agency in Kolkata:"
              )}{" "}
            </span>
            {t("client.home.hero.line1", "From idea")}
            <br />
            {t("client.home.hero.line2", "to")} <Typed words={words} />
          </h1>
        </div>
        <div className="intro">
          <p>
            {t(
              "client.home.hero.intro",
              "We design and build websites, apps, brands and campaigns that turn your ideas into reality."
            )}
          </p>
          <div className="cta-row">
            <Magnetic>
              <Cta />
            </Magnetic>
            <More href="/works">
              {t("client.home.hero.viewWork", "View our work")}
            </More>
          </div>
        </div>
        <div className="stat-grid">
          {STATS.map((s) => (
            <article className="stat-card" key={s.value}>
              <strong>{s.value}</strong>
              <div className="stat-bottom">
                <p>{t(s.text.key, s.text.en)}</p>
                <TransitionLink
                  href={s.href}
                  className="round-link"
                  aria-label={t(s.label.key, s.label.en)}
                >
                  ↗
                </TransitionLink>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
