"use client";

import { useEffect, useRef } from "react";
import { Check, Clock } from "lucide-react";
import { ScrollTrigger } from "@/lib/gsap";
import { More } from "@/components/studio/ui";
import Mark from "@/components/studio/Mark";
import { useT } from "@/i18n/client";
import { m } from "@/i18n/t";

// The manifesto in three parts; the middle one is painted in the accent colour.
const LINE = [
  m(
    "client.common.care.line_start",
    "Launching is just the beginning. We stay with you"
  ),
  m("client.common.care.line_accent", "after launch,"),
  m(
    "client.common.care.line_end",
    "keep your site fast, safe and up to date, and help you grow it."
  ),
];
const PENDING = [
  m("client.common.care.pending.hosting", "Hosting · Setting up"),
  m("client.common.care.pending.updates", "Updates · Pending"),
  m("client.common.care.pending.security", "Security scan · Running"),
  m("client.common.care.pending.backup", "Backup · Scheduled"),
  m("client.common.care.pending.support", "Support request · New"),
];
const DONE = [
  m("client.common.care.done.hosting", "Hosting · Live"),
  m("client.common.care.done.updates", "Updates · Installed"),
  m("client.common.care.done.security", "Security · Protected"),
  m("client.common.care.done.backup", "Backup · Completed"),
  m("client.common.care.done.support", "Support · Answered"),
];
const TAGS = [
  m("client.common.care.tag.hosting", "Hosting"),
  m("client.common.care.tag.maintenance", "Maintenance"),
  m("client.common.care.tag.updates", "Updates"),
  m("client.common.care.tag.security", "Security"),
  m("client.common.care.tag.support", "Support"),
];

// What the audit looks at: centre of each chip in the 400x300 drawing.
const CHECKS = [
  [m("client.common.care.check.speed", "Speed"), 68, 58],
  [m("client.common.care.check.seo", "SEO"), 134, 34],
  [m("client.common.care.check.mobile", "Mobile"), 200, 62],
  [m("client.common.care.check.security", "Security"), 268, 36],
  [m("client.common.care.check.links", "Links"), 332, 60],
];
const RESULTS = [
  m("client.common.care.result.speed", "Speed report ready"),
  m("client.common.care.result.seo", "SEO notes ready"),
  m("client.common.care.result.fixes", "Fix list sent"),
];

// One conveyor of status rows; the list is doubled so the loop has no seam.
function Panel({ side, rows, done }) {
  const { t } = useT();
  const Icon = done ? Check : Clock;
  return (
    <div className={`care-panel is-${side}`}>
      <div className="care-stage">
        <ul className="care-track">
          {[...rows, ...rows].map((row, i) => (
            <li key={i} className={done ? "care-row is-done" : "care-row"}>
              <i>
                <Icon size={11} strokeWidth={3} />
              </i>
              {t(row.key, row.en)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// Checks flow down a funnel into Wefik and come out as results.
function AuditDrawing() {
  const { t } = useT();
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
        <circle key={name.key} className="audit-dot" r="3" opacity="0">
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
        <g key={name.key} transform={`translate(${x} ${y})`}>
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
              {t(name.key, name.en)}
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
        <g key={text.key} transform="translate(200 240)">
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
              {t(text.key, text.en)}
            </text>
          </g>
        </g>
      ))}
    </svg>
  );
}

// Word-by-word manifesto followed by the two after-launch offers.
export default function Care() {
  const { t } = useT();
  const text = useRef(null);
  // Every word is its own span; the accent part keeps its colour.
  const words = LINE.flatMap((part, n) =>
    t(part.key, part.en)
      .split(" ")
      .filter(Boolean)
      .map((w) => [w, n === 1])
  );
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
    <section
      className="wrap sec"
      aria-label={t("client.common.care.aria", "After launch")}
    >
      <p className="manifesto" ref={text}>
        {words.map(([w, accent], i) => (
          <span key={i} className={accent ? "is-accent" : undefined}>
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
            <p className="eyebrow">
              {t("client.common.care.eyebrow", "Wefik care")}
            </p>
            <h3>
              {t(
                "client.common.care.title",
                "We don't disappear after launch."
              )}
            </h3>
            <p>
              {t(
                "client.common.care.text",
                "Affordable website maintenance handled by the same team that built your product."
              )}
            </p>
            <div className="tags">
              {TAGS.map((tag) => (
                <span key={tag.key}>{t(tag.key, tag.en)}</span>
              ))}
            </div>
            <More href="/expertise/website-maintenance" accent>
              {t("client.common.care.link", "See maintenance plans")}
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
            <p className="eyebrow">
              {t("client.common.audit.eyebrow", "Free · No obligation")}
            </p>
            <h3>{t("client.common.audit.title", "Free website audit")}</h3>
            <p>
              {t(
                "client.common.audit.text",
                "Send us your address and we will tell you what is slowing your site down."
              )}
            </p>
            <More href="/free-website-audit" accent>
              {t("client.common.audit.link", "Get my audit")}
            </More>
          </div>
        </article>
      </div>
    </section>
  );
}
