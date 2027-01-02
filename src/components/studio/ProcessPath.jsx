"use client";

import { useEffect, useRef } from "react";
import { More } from "@/components/studio/ui";
import ProcessIcon from "@/components/studio/ProcessIcon";
import { ScrollTrigger } from "@/lib/gsap";
import { useT } from "@/i18n/client";
import { m } from "@/i18n/t";

// Positions are in the drawing's own 1440 x 1460 units.
const VIEW = { w: 1440, h: 1460 };
const STEPS = [
  {
    title: m("client.common.process.discovery.title", "Discovery"),
    text: m(
      "client.common.process.discovery.text",
      "We learn your brand, goals and audience."
    ),
    at: [1120, 330],
    side: "right",
  },
  {
    title: m("client.common.process.concept.title", "Concept & Strategy"),
    text: m(
      "client.common.process.concept.text",
      "We plan a roadmap before we build."
    ),
    at: [420, 610],
    side: "left",
  },
  {
    title: m("client.common.process.build.title", "Design & Build"),
    text: m(
      "client.common.process.build.text",
      "Sleek design and smooth development."
    ),
    at: [1040, 900],
    side: "right",
  },
  {
    title: m("client.common.process.launch.title", "Launch & Amplify"),
    text: m("client.common.process.launch.text", "We ship it and get it seen."),
    at: [420, 1110],
    side: "left",
  },
  {
    title: m("client.common.process.grow.title", "Evolve & Grow"),
    text: m(
      "client.common.process.grow.text",
      "We track, refine and keep improving."
    ),
    at: [900, 1330],
    side: "right",
  },
];
// Passes through every step, with one loop on the way to the third.
const ROUTE =
  "M760 0 C760 170 1120 150 1120 330 C1120 470 420 450 420 610 " +
  "C420 735 540 790 655 750 C775 708 765 588 690 590 C615 592 600 706 700 770 " +
  "C800 834 1040 780 1040 900 C1040 1030 420 970 420 1110 " +
  "C420 1250 900 1190 900 1330";

// How far along the route (0 to 1) each step sits.
function stepMarks(path, total) {
  const SAMPLES = 400;
  const points = Array.from({ length: SAMPLES + 1 }, (_, i) =>
    path.getPointAtLength((total * i) / SAMPLES)
  );
  return STEPS.map(({ at: [x, y] }) => {
    let best = 0;
    let gap = Infinity;
    points.forEach((p, i) => {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < gap) {
        gap = d;
        best = i;
      }
    });
    return best / SAMPLES;
  });
}

// A lime route through the five steps, drawn as the visitor scrolls.
export default function ProcessPath() {
  const { t } = useT();
  const section = useRef(null);
  const route = useRef(null);
  const tip = useRef(null);

  useEffect(() => {
    // hold the nodes: React empties refs before this effect's cleanup runs, and
    // ScrollTrigger can still refresh in that gap during a page change
    const el = section.current;
    const line = route.current;
    const dot = tip.current;
    const steps = [...el.querySelectorAll(".proc-step")];
    // The drawn route needs the wide layout; narrow screens list the steps.
    const media = window.matchMedia(
      "(min-width: 1101px) and (prefers-reduced-motion: no-preference)"
    );
    let trigger;

    const stop = () => {
      trigger?.kill();
      trigger = undefined;
      el.removeAttribute("data-anim");
      line.style.strokeDashoffset = "0";
    };

    const start = () => {
      const total = line.getTotalLength();
      const marks = stepMarks(line, total);
      const paint = ({ progress }) => {
        line.style.strokeDashoffset = String(1 - progress);
        const p = line.getPointAtLength(total * progress);
        dot.setAttribute("transform", `translate(${p.x} ${p.y})`);
        dot.style.opacity = progress > 0.005 && progress < 0.995 ? "1" : "0";
        // A step appears just before the line reaches it.
        steps.forEach((s, i) =>
          s.classList.toggle("is-on", progress >= marks[i] - 0.03)
        );
      };
      el.setAttribute("data-anim", "");
      trigger = ScrollTrigger.create({
        trigger: el,
        start: "top 65%",
        end: "bottom 85%",
        onUpdate: paint,
        onRefresh: paint,
      });
      paint(trigger);
    };

    const sync = () => {
      stop();
      if (media.matches) start();
    };
    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return (
    <section
      className="proc on-dark"
      ref={section}
      aria-labelledby="process-title"
    >
      <svg
        className="proc-line"
        viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
        aria-hidden="true"
      >
        <path ref={route} d={ROUTE} pathLength="1" />
        <g ref={tip} className="proc-tip">
          <circle className="proc-halo" r="22" />
          <circle r="9" />
        </g>
      </svg>
      <div className="proc-head">
        <p className="eyebrow">
          {t("client.common.process.eyebrow", "Process")}
        </p>
        <h2 id="process-title">
          {t("client.common.process.title", "How we take your idea live.")}
        </h2>
        <p className="lead">
          {t(
            "client.common.process.lead",
            "Five stages and one team, so you always know what happens next."
          )}
        </p>
        <More href="/agency" accent>
          {t("client.common.process.link", "See how we work")}
        </More>
      </div>
      <ol className="proc-list">
        {STEPS.map(({ title, text, at: [x, y], side }, i) => (
          <li
            key={title.key}
            className="proc-step"
            data-side={side}
            style={{
              "--x": `${(x / VIEW.w) * 100}%`,
              "--y": `${(y / VIEW.h) * 100}%`,
            }}
          >
            <ProcessIcon step={i} />
            <div className="proc-txt">
              <span className="proc-num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{t(title.key, title.en)}</h3>
              <p>{t(text.key, text.en)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
