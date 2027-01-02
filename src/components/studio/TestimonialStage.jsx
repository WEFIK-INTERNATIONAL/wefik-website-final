"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { More } from "@/components/studio/ui";
import { ScrollTrigger } from "@/lib/gsap";
import { TESTIMONIALS } from "@/lib/testimonials";
import { useT } from "@/i18n/client";

const GROW_PX = 530; // scroll distance over which the tile becomes the card
const TILE = 120;
const SWAP_MS = 200;
const PILL_MS = 500;
const ease = (t) => 1 - (1 - t) ** 3;

// "Founder, Niva Homeo" stays as it is; a role that repeats the name drops it.
const byline = ({ name, role }) =>
  [name, role.replace(new RegExp(`^${name}[,\\s]*`, "i"), "")].join(" · ");

function Quote({ item }) {
  return (
    <figure>
      <blockquote>
        <p>
          <span className="tm-text">
            <span className="tm-mark is-open" aria-hidden="true">
              “
            </span>
            {item.content}
            <span className="tm-mark is-close" aria-hidden="true">
              ”
            </span>
          </span>
        </p>
      </blockquote>
      <figcaption>{byline(item)}</figcaption>
    </figure>
  );
}

// A small quote tile that grows into the testimonial card as the page scrolls.
export default function TestimonialStage() {
  const { t } = useT();
  const section = useRef(null);
  const tabs = useRef(null);
  const pill = useRef(null);
  const grow = useRef(null);
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    // hold the nodes: ScrollTrigger can refresh after React has emptied refs
    const el = section.current;
    const card = el.querySelector(".tg-card");
    const fly = el.querySelector(".tg-fly");
    const media = window.matchMedia("(prefers-reduced-motion: no-preference)");

    const paint = ({ progress }) => {
      const p = ease(progress);
      const x = Math.max(0, (card.offsetWidth - TILE) / 2) * (1 - p);
      const y = Math.max(0, (card.offsetHeight - TILE) / 2) * (1 - p);
      card.style.clipPath = `inset(${y}px ${x}px round ${24 + 16 * p}px)`;

      // the mark travels from the middle of the tile to the start of the quote
      const mark = el.querySelector(".tm-live .is-open");
      const from = card.getBoundingClientRect();
      const to = mark.getBoundingClientRect();
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      fly.style.transform = `translate(${dx * p}px, ${dy * p + 14 * (1 - p)}px) scale(${1 + 0.2 * p})`;
      fly.style.color = `color-mix(in srgb, rgb(255 255 255 / 0.15) ${p * 100}%, var(--lime))`;
      el.toggleAttribute("data-reveal", p > 0.85);
    };

    const stop = () => {
      grow.current?.kill();
      grow.current = null;
      el.removeAttribute("data-grow");
      el.removeAttribute("data-reveal");
      card.style.clipPath = "";
    };
    const sync = () => {
      stop();
      if (!media.matches) return;
      el.setAttribute("data-grow", "");
      grow.current = ScrollTrigger.create({
        trigger: el,
        // starts as the tile scrolls in, so the screen is never an empty page
        start: "top 45%",
        end: `+=${GROW_PX}`,
        onUpdate: paint,
        onRefresh: paint,
      });
      paint(grow.current);
    };
    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      stop();
    };
  }, []);

  // the old quote blurs out before the new one comes in
  useEffect(() => {
    if (active === shown) return;
    const t = setTimeout(() => setShown(active), SWAP_MS);
    return () => clearTimeout(t);
  }, [active, shown]);

  // slide the white pill to the chosen name, following it while it opens
  useEffect(() => {
    const list = tabs.current;
    const bg = pill.current;
    const tab = list.querySelectorAll('[role="tab"]')[active];
    const from = { x: bg.offsetLeft, w: bg.offsetWidth };
    const start = performance.now();
    let frame;
    const step = (now) => {
      const t = from.w ? Math.min(1, (now - start) / PILL_MS) : 1;
      const k = ease(t);
      bg.style.left = `${from.x + (tab.offsetLeft - from.x) * k}px`;
      bg.style.width = `${from.w + (tab.offsetWidth - from.w) * k}px`;
      // keep going a little so late width changes are caught
      if (now - start < PILL_MS + 100) frame = requestAnimationFrame(step);
      // on narrow screens the row scrolls: bring the chosen name into view
      else
        list.scrollTo({
          left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2,
          behavior: "smooth",
        });
    };
    frame = requestAnimationFrame(step);
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(step);
    });
    ro.observe(list);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [active]);

  const onKey = (e) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const next = (active + move + TESTIMONIALS.length) % TESTIMONIALS.length;
    setActive(next);
    tabs.current.querySelectorAll('[role="tab"]')[next].focus();
  };

  return (
    <section
      className="tg"
      ref={section}
      aria-label={t("client.home.testimonials.aria", "Testimonials")}
    >
      <div className="tg-sticky">
        <div className="tg-card on-dark">
          <button
            type="button"
            className="tg-enter sr-only"
            onClick={() => window.scrollTo({ top: grow.current?.end })}
          >
            {t("client.home.testimonials.show", "Show client testimonials")}
          </button>
          <span className="tg-fly" aria-hidden="true">
            “
          </span>
          <p className="eyebrow tg-part">
            {t("client.home.testimonials.eyebrow", "Testimonials")}
          </p>
          <div className="tm-stage tg-part">
            {TESTIMONIALS.map((q) => (
              <div key={q.name} className="tm-ghost" aria-hidden="true">
                <Quote item={q} />
              </div>
            ))}
            <div
              id="tm-panel"
              role="tabpanel"
              aria-live="polite"
              className={active === shown ? "tm-live" : "tm-live is-leaving"}
            >
              <Quote item={TESTIMONIALS[shown]} />
            </div>
          </div>
          <div
            className="tm-tabs tg-part"
            role="tablist"
            aria-label={t("client.home.testimonials.choose", "Choose a client")}
            ref={tabs}
            onKeyDown={onKey}
          >
            <span className="tm-pill" ref={pill} aria-hidden="true" />
            {TESTIMONIALS.map((q, n) => (
              <button
                key={q.name}
                type="button"
                role="tab"
                aria-selected={n === active}
                aria-controls="tm-panel"
                aria-label={q.name}
                tabIndex={n === active ? 0 : -1}
                className="tm-tab"
                onClick={() => setActive(n)}
              >
                <Image src={q.avatar} alt="" width={40} height={40} />
                <span className="tm-name" aria-hidden="true">
                  <span>{q.name}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="tg-part">
            <More href="/works" accent>
              {t("client.home.testimonials.link", "See our work")}
            </More>
          </div>
        </div>
      </div>
    </section>
  );
}
