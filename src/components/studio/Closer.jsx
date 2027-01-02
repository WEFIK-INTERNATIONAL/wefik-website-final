"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { Cta, More } from "@/components/studio/ui";
import { Typed } from "@/components/studio/Effects";
import { ScrollTrigger } from "@/lib/gsap";
import { useShell } from "@/i18n/shell";

const WORDS = ["BUILD IT.", "DESIGN IT.", "LAUNCH IT."];
const WORDS_EN = WORDS.join("|");

// Keep in step with the matching media query in studio.css.
export const PINNED =
  "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

const clamp = (v) => Math.min(1, Math.max(0, v));
const span = (p, from, to) => clamp((p - from) / (to - from));
const inOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const smooth = (t) => t * t * (3 - 2 * t);

// Closing scene: the studio lock-up gives way to a call-to-action tile that
// grows into a full card while the page is pinned.
export default function Closer() {
  const { t } = useShell();
  const words = t("closer.words", WORDS_EN).split("|");
  const root = useRef(null);

  useEffect(() => {
    // hold the nodes: refs are emptied before this effect's cleanup runs
    const el = root.current;
    const track = el.querySelector(".bc-track");
    const head = el.querySelector(".bc-head");
    const words = [...el.querySelectorAll(".bc-word")];
    const logo = el.querySelector(".bc-logo");
    const rule = el.querySelector(".bc-rule");
    const card = el.querySelector(".bc-card");
    const content = el.querySelector(".bc-content");
    const items = [...el.querySelectorAll(".bc-item")];

    const paint = (p) => {
      const W = card.offsetWidth;
      const H = card.offsetHeight;
      const top0 = head.offsetTop + head.offsetHeight + 48;
      const side0 = W / 2 - 204;
      const side1 = Math.max(16, (W - 1232) / 2);

      const tall = inOut(span(p, 0, 0.8)); // height opens a touch after width
      const wide = inOut(span(p, 0, 0.7));
      const top = top0 + (112 - top0) * tall;
      const side = side0 + (side1 - side0) * wide;
      card.style.clipPath = `inset(${top}px ${side}px ${32 * tall}px round 40px)`;
      content.style.translate = `0 ${((top0 + H - 112 - (H - 32)) / 2) * (1 - tall)}px`;

      const drift = Math.sin((span(p, 0, 0.4) * Math.PI) / 2) * W * 0.049;
      const gone = smooth(span(p, 0.16, 0.37));
      words.forEach((w, i) => {
        w.style.translate = `${i ? -drift : drift}px 0`;
        w.style.scale = String(1 - 0.04 * gone);
        w.style.opacity = String(1 - gone);
        w.style.filter = gone ? `blur(${6 * gone}px)` : "";
      });
      const mark = smooth(span(p, 0.18, 0.42));
      logo.style.opacity = String(1 - mark);
      logo.style.scale = String(1 - 0.04 * mark);
      rule.style.opacity = String(1 - span(p, 0.1, 0.3));

      items.forEach((item, i) => {
        const shown = span(p, 0.4 + i * 0.022, 0.49 + i * 0.022);
        item.style.opacity = String(shown);
        item.style.translate = `0 ${24 * (1 - shown)}px`;
        item.style.filter = shown < 1 ? `blur(${8 * (1 - shown)}px)` : "";
      });
    };

    const media = window.matchMedia(PINNED);
    let st;
    const stop = () => {
      st?.kill();
      st = null;
      [...words, logo, rule, card, content, ...items].forEach((n) =>
        n.removeAttribute("style")
      );
    };
    const start = () => {
      stop();
      if (!media.matches) return;
      st = ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => paint(self.progress),
        onRefresh: (self) => paint(self.progress),
      });
      paint(st.progress);
    };
    start();
    media.addEventListener("change", start);
    // keyboard users must not tab into a closed card
    const open = () => st && paint(1);
    card.addEventListener("focusin", open);
    return () => {
      media.removeEventListener("change", start);
      card.removeEventListener("focusin", open);
      stop();
    };
  }, []);

  return (
    <section
      className="bc"
      ref={root}
      aria-label={t("closer.aria", "Start a project")}
    >
      <div className="bc-track">
        <div className="bc-stage">
          <div className="bc-head wrap">
            <div className="bc-brand" aria-hidden="true">
              <span className="bc-word">Wefik</span>
              <span className="bc-logo">
                <Image
                  src="/brand/wefik-glass.webp"
                  alt=""
                  width={640}
                  height={365}
                  sizes="(min-width: 1024px) 190px, 120px"
                />
              </span>
              <span className="bc-word">Studio</span>
            </div>
            <div className="bc-rule">
              <span>{t("closer.rule1", "Digital agency · Kolkata")}</span>
              <i />
              <span>{t("closer.rule2", "Real life genie of your idea")}</span>
            </div>
          </div>
          <div className="bc-card on-dark">
            <div className="bc-content">
              <p className="bc-item bc-tag">
                <span className="bc-dot" aria-hidden="true" />
                {t("closer.tag", "Now booking new projects")}
              </p>
              <h2>
                <span className="bc-item">
                  {t("closer.h1", "Have an idea?")}
                </span>
                <span className="bc-item">
                  {t("closer.lets", "Let's")} <Typed words={words} />
                </span>
              </h2>
              <p className="bc-item bc-text">
                {t(
                  "closer.text",
                  "Book a free 30-minute call. We reply to every enquiry within 24 hours."
                )}
              </p>
              <div className="bc-item cta-row">
                <Cta />
                <More href="/contact#contact-form">
                  {t("cta.message", "Send a message")}
                </More>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
