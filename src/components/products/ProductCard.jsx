import Image from "next/image";
import { ArrowRight } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import ProductLogo from "./ProductLogo";
import { getT } from "@/i18n/server";

// A small drawing of each product's screen. Shapes only: no invented numbers.
const bars = (widths) =>
  widths.map((w, i) => (
    <span className="pm-bar" key={i} style={{ width: `${w}%` }} />
  ));

const MOCKS = {
  weclip: (
    <>
      <span className="pm-video">
        <i className="pm-play" />
      </span>
      <span className="pm-track">
        <b style={{ left: "4%", width: "30%" }} />
        <b style={{ left: "38%", width: "22%" }} />
        <b style={{ left: "64%", width: "30%" }} />
      </span>
      <span className="pm-track">
        <b style={{ left: "10%", width: "40%" }} />
        <b style={{ left: "54%", width: "26%" }} />
      </span>
      <i className="pm-head" />
    </>
  ),
  tillivo: (
    <>
      <span className="pm-bar pm-bar--title" />
      {[72, 56, 64, 48].map((w, i) => (
        <span className="pm-row" key={i}>
          <i className="pm-dot" />
          <span className="pm-bar" style={{ width: `${w}%` }} />
          <span className="pm-bar pm-bar--short" />
        </span>
      ))}
      <span className="pm-total">
        <span className="pm-bar pm-bar--short" />
        <b />
      </span>
    </>
  ),
  "wefik-hrms": (
    <>
      {[
        ["#4d7c0f", "#a3e635", "is-on"],
        ["#0891b2", "#22d3ee", "is-on"],
        ["#e11d48", "#fb7185", "is-wait"],
        ["#7c3aed", "#c084fc", "is-on"],
      ].map(([a, b, state], i) => (
        <span className="pm-row" key={i}>
          <i
            className="pm-avatar"
            style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
          />
          <span className="pm-lines">
            <span className="pm-bar" style={{ width: `${70 - i * 8}%` }} />
            <span className="pm-bar pm-bar--short" />
          </span>
          <i className={`pm-chip ${state}`} />
        </span>
      ))}
    </>
  ),
  // a small extension popup: a few tools, each with a switch
  kuracode: (
    <>
      <span className="pm-bar pm-bar--title" />
      {[62, 48, 56, 40].map((w, i) => (
        <span className="pm-row" key={i}>
          <i className="pm-dot" />
          <span className="pm-bar" style={{ width: `${w}%` }} />
          <i className={`pm-switch ${i % 3 === 1 ? "" : "is-on"}`} />
        </span>
      ))}
    </>
  ),
  // a menu: dishes with a round photo and a price bar
  zueat: (
    <>
      <span className="pm-bar pm-bar--title" />
      {[0, 1, 2].map((i) => (
        <span className="pm-row" key={i}>
          <i className="pm-thumb" style={{ opacity: 1 - i * 0.18 }} />
          <span className="pm-lines">
            <span className="pm-bar" style={{ width: `${68 - i * 10}%` }} />
            <span className="pm-bar pm-bar--short" />
          </span>
          <i className="pm-chip is-on" />
        </span>
      ))}
    </>
  ),
  // a chat: answers on the left, questions on the right
  wefu: (
    <>
      <span className="pm-msg">{bars([80, 52])}</span>
      <span className="pm-msg is-me">{bars([60])}</span>
      <span className="pm-msg">{bars([72, 40])}</span>
      <span className="pm-msg is-me">{bars([46])}</span>
    </>
  ),
};

// One product as a card: a coloured stage with a drawing of its screen.
export default function ProductCard({ product: p }) {
  const t = getT();
  return (
    <TransitionLink
      href={`/products/${p.slug}`}
      className="pc"
      aria-label={`${p.name}: ${p.tagline}`}
      style={{ "--pc-a": p.color[0], "--pc-b": p.color[1] }}
    >
      <span className="pc-stage" aria-hidden="true">
        <span className="pc-glow" />
        <span className="pc-win">
          <span className="pc-chrome">
            <i />
            <i />
            <i />
          </span>
          {p.screenshots?.length ? (
            // Real screenshot of the product in the card's window.
            <span className="pc-shot">
              <Image
                src={p.screenshots[0].src}
                alt={p.screenshots[0].alt ?? ""}
                fill
                sizes="(min-width: 1024px) 380px, 90vw"
                className="pc-shot-img"
              />
            </span>
          ) : (
            <span className={`pc-body pc-body--${p.slug}`}>
              {MOCKS[p.slug]}
            </span>
          )}
        </span>
        <span className="pc-logo">
          <ProductLogo
            product={p}
            size={52}
            label={t("products.logo.label", "{name} logo", { name: p.name })}
          />
        </span>
      </span>
      <span className="pc-info">
        <span className="pc-text">
          <span className="pc-name">{p.name}</span>
          <span className="pc-cat">{p.category}</span>
          <span className="pc-desc">{p.tagline}</span>
        </span>
        <span className="pc-go" aria-hidden="true">
          <ArrowRight size={18} />
        </span>
      </span>
    </TransitionLink>
  );
}
