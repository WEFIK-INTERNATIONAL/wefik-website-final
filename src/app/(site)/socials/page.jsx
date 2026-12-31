"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import AmbitionBadge from "@/components/ui/AmbitionBadge";
import SocialIcon from "@/components/ui/SocialIcon";
import TransitionLink from "@/components/ui/TransitionLink";
import { SOCIALS, LINKS_HUB } from "@/lib/socials";
import { copyText } from "@/lib/copyText";

const COPIED_MS = 1800;

function useCopied() {
  const [copiedId, setCopiedId] = useState(null);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (id, text) => {
    const ok = await copyText(text);
    if (!ok) return;
    setCopiedId(id);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopiedId(null), COPIED_MS);
  };

  return { copiedId, copy };
}

const TONES = ["is-lime", "is-cyan", "is-rose", "is-deep", "is-ink", "is-lime"];

function SocialCard({ social, tone, copied, onCopy }) {
  const { id, name, handle, url, blurb, iconPath } = social;

  return (
    <li className={`ct-card so-card ${tone} rv`}>
      <span className="ct-glow" aria-hidden="true" />
      <div className="so-top">
        <span className="ct-ico" aria-hidden="true">
          <SocialIcon path={iconPath} size={22} />
        </span>
        <span className="pc-go" aria-hidden="true">
          <ArrowUpRight size={18} />
        </span>
      </div>
      <span className="so-name">{name}</span>
      {/* Stretched link: the whole card opens the profile. */}
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open WEFIK on ${name} (${handle}) in a new tab`}
        className="so-handle"
      >
        {handle}
      </a>
      <p>{blurb}</p>
      <button
        type="button"
        onClick={() => onCopy(id, handle)}
        aria-label={
          copied ? `${handle} copied` : `Copy ${name} handle ${handle}`
        }
        className="so-copy"
        data-copied={copied || undefined}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
        {copied ? "Copied" : "Copy handle"}
      </button>
    </li>
  );
}

export default function SocialsPage() {
  const { copiedId, copy } = useCopied();
  const copiedSocial = SOCIALS.find((s) => s.id === copiedId);

  return (
    <main id="main">
      <header className="wrap page-hero">
        <p className="eyebrow">Our handles</p>
        <h1>
          Find us <span className="prod-accent">everywhere.</span>
        </h1>
        <p className="lead">
          Reels, launches, hiring news and behind the scenes. Tap a card to open
          the profile, or copy the handle in one click.
        </p>
        <p className="lead">
          Writing about us or tagging us?{" "}
          <TransitionLink href="/legal/brand-assets" className="so-brand-link">
            Grab our logos and brand colours
          </TransitionLink>{" "}
          from the asset library.
        </p>
        <p className="lead">
          Every WEFIK link, products included, lives at{" "}
          <a
            href={LINKS_HUB.url}
            target="_blank"
            rel="noopener noreferrer"
            className="so-brand-link"
          >
            links.wefik.in
          </a>
          .
        </p>
        <ul className="so-icons">
          {SOCIALS.map(({ id, name, url, iconPath }) => (
            <li key={id}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`WEFIK on ${name}`}
                title={name}
              >
                <SocialIcon path={iconPath} size={18} />
              </a>
            </li>
          ))}
        </ul>
      </header>

      <section className="wrap bl-sec" aria-label="Social profiles">
        <ul className="cr-culture so-grid">
          {SOCIALS.map((social, i) => (
            <SocialCard
              key={social.id}
              social={social}
              tone={TONES[i % TONES.length]}
              copied={copiedId === social.id}
              onCopy={copy}
            />
          ))}
        </ul>
      </section>

      <section className="wrap bl-sec" aria-labelledby="so-reviews-title">
        <div className="bg-bg-secondary flex flex-col gap-6 rounded-[2rem] border border-[var(--line)] p-7 md:flex-row md:items-center md:justify-between md:p-10">
          <div className="max-w-xl">
            <p className="eyebrow">Reviews</p>
            <h2
              id="so-reviews-title"
              className="text-text-primary mt-3 text-[26px] leading-tight font-semibold tracking-[-0.02em]"
            >
              WEFIK on AmbitionBox
            </h2>
            <p className="text-text-muted mt-2 text-[15px] leading-relaxed">
              Company ratings and employee reviews.
            </p>
          </div>
          <AmbitionBadge className="shrink-0 self-start md:self-center" />
        </div>
      </section>

      <p className="sr-only" aria-live="polite">
        {copiedSocial ? `${copiedSocial.handle} copied to clipboard` : ""}
      </p>
    </main>
  );
}
