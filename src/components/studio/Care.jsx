"use client";

import { useEffect, useRef } from "react";
import { Check, Clock } from "lucide-react";
import { ScrollTrigger } from "@/lib/gsap";
import { More } from "@/components/studio/ui";
import Mark from "@/components/studio/Mark";

const LINE =
  "Launching is just the beginning. We stay with you after launch, keep your site fast, safe and up to date, and help you grow it.";
// Words painted in the accent colour.
const ACCENT = ["after", "launch,"];
const PENDING = [
  "Hosting · Setting up",
  "Updates · Pending",
  "Security scan · Running",
  "Backup · Scheduled",
  "Support request · New",
];
const DONE = [
  "Hosting · Live",
  "Updates · Installed",
  "Security · Protected",
  "Backup · Completed",
  "Support · Answered",
];
const TAGS = ["Hosting", "Maintenance", "Updates", "Security", "Support"];

// What the audit looks at: centre of each chip in the 400x300 drawing.
const CHECKS = [
  ["Speed", 68, 58],
  ["SEO", 134, 34],
  ["Mobile", 200, 62],
  ["Security", 268, 36],
  ["Links", 332, 60],
];
const RESULTS = ["Speed report ready", "SEO notes ready", "Fix list sent"];

// One conveyor of status rows; the list is doubled so the loop has no seam.
function Panel({ side, rows, done }) {
  const Icon = done ? Check : Clock;
  return (
    <div className={`care-panel is-${side}`}>
      <div className="care-stage">
        <ul className="care-track">
          {[...rows, ...rows].map((text, i) => (
            <li key={i} className={done ? "care-row is-done" : "care-row"}>
              <i>
                <Icon size={11} strokeWidth={3} />
              </i>
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// Checks flow down a funnel into Wefik and come out as results.
function AuditDrawing() {
  return (
    <svg className="audit-vis" viewBox="0 0 400 300" aria-hidden="true">
      <defs>
        <linearGradient id="audit-core" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#1f3115" />
          <stop offset="0.55" stopColor="#5d9416" />
          <stop offset="1" stopColor="#a3e635" />
        </linearGradient>
      </defs>
      <path
        className="audit-funnel"
        d="M22 0 H378 C378 90 232 108 224 192 H176 C168 108 22 90 22 0 Z"
      />
      {CHECKS.map(([name, x, y], i) => (
        <circle key={name} className="audit-dot" r="3" opacity="0">
          <animateMotion
            dur="6s"
            begin={`${i * 1.2}s`}
            repeatCount="indefinite"
            path={`M${x} ${y + 14} C${x} ${y + 70} 200 120 200 176`}
          />
          <animate
            attributeName="opacity"
            dur="6s"
            begin={`${i * 1.2}s`}
            repeatCount="indefinite"
            values="0;0.9;0.9;0"
            keyTimes="0;0.15;0.8;1"
          />
        </circle>
      ))}
      {CHECKS.map(([name, x, y], i) => (
        <g key={name} transform={`translate(${x} ${y})`}>
          <g className="audit-float" style={{ "--d": `${i * -1.1}s` }}>
            <rect
              className="audit-chip"
              x="-30"
              y="-13"
              width="60"
              height="26"
              rx="13"
            />
            <text className="audit-text" y="4" textAnchor="middle">
              {name}
            </text>
          </g>
        </g>
      ))}
      <g transform="translate(200 192)">
        <circle r="27" fill="url(#audit-core)" />
        <g transform="translate(-17 -9) scale(0.22)" fill="#fff">
          <path d="M116.72,89.43l-1.61-0.92L75.3,65.68L37.2,86.14c-1.91,1.02-4.28,0.16-5.08-1.85L9.34,27.6L0.28,5.05C-1.11,1.59,3-1.46,5.91,0.86L60.8,44.65L82.4,61.87l32.83,26.37L116.72,89.43z" />
          <path d="M149.72,0.47c3.21-1.73,6.81,1.56,5.37,4.92l-13.3,31l-19.48,47.96c-0.99,2.44-4.08,3.19-6.08,1.48L91.49,64.67l-23.72-20.2L149.72,0.47z" />
        </g>
      </g>
      {RESULTS.map((text, i) => (
        <g key={text} transform="translate(200 240)">
          <g className="audit-toast" style={{ "--d": `${i * 1.4}s` }}>
            <rect
              className="audit-chip"
              x="-74"
              y="-13"
              width="148"
              height="26"
              rx="13"
            />
            <circle cx="-58" r="7" fill="#a3e635" />
            <path d="M-61 0 l2.2 2.2 l4 -4.4" className="audit-tick" />
            <text className="audit-text" x="-44" y="4">
              {text}
            </text>
          </g>
        </g>
      ))}
    </svg>
  );
}

// Word-by-word manifesto followed by the two after-launch offers.
export default function Care() {
  const text = useRef(null);
  useEffect(() => {
    const words = [...text.current.children];
    const paint = (self) =>
      words.forEach((w, i) =>
        w.classList.toggle("is-on", i < self.progress * words.length)
      );
    const st = ScrollTrigger.create({
      trigger: text.current,
      start: "top 85%",
      end: "bottom 45%",
      onUpdate: paint,
      onRefresh: paint,
    });
    paint(st);
    return () => st.kill();
  }, []);

  return (
    <section className="wrap sec" aria-label="After launch">
      <p className="manifesto" ref={text}>
        {LINE.split(" ").map((w, i) => (
          <span
            key={i}
            className={ACCENT.includes(w) ? "is-accent" : undefined}
          >
            {w}{" "}
          </span>
        ))}
      </p>
      <div className="care">
        <article className="care-card rv">
          <div className="care-vis" aria-hidden="true">
            <Panel side="top" rows={PENDING} />
            <p className="care-label">
              <Mark size={30} />
              WEFIK
            </p>
            <Panel side="bottom" rows={DONE} done />
          </div>
          <div className="care-copy">
            <p className="eyebrow">Wefik care</p>
            <h3>We don&apos;t disappear after launch.</h3>
            <p>
              Affordable website maintenance handled by the same team that built
              your product.
            </p>
            <div className="tags">
              {TAGS.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <More href="/expertise/website-maintenance" accent>
              See maintenance plans
            </More>
          </div>
        </article>
        <article className="care-card is-comet rv" style={{ "--d": "120ms" }}>
          <span className="comet-glow" aria-hidden="true" />
          <svg className="comet-line" aria-hidden="true">
            <rect pathLength="100" />
          </svg>
          <AuditDrawing />
          <div className="care-copy">
            <p className="eyebrow">Free · No obligation</p>
            <h3>Free website audit</h3>
            <p>
              Send us your address and we will tell you what is slowing your
              site down.
            </p>
            <More href="/free-website-audit" accent>
              Get my audit
            </More>
          </div>
        </article>
      </div>
    </section>
  );
}
