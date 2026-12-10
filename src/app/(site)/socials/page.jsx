"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import SplitWords from "@/components/ui/SplitWords";
import ContactCTA from "@/components/ui/ContactCTA";
import SocialIcon from "@/components/ui/SocialIcon";
import { SOCIALS } from "@/lib/socials";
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

function SocialCard({ social, copied, onCopy }) {
  const { id, name, handle, url, blurb, iconPath } = social;

  return (
    <li className="social-card group border-border bg-bg-card hover:border-accent/40 relative flex flex-col justify-between gap-8 overflow-hidden rounded-3xl border p-7 opacity-0 transition-all duration-500 hover:shadow-[0_20px_60px_-10px_rgba(0,0,0,0.08)] md:p-8">
      <div className="flex items-start justify-between gap-4">
        <div className="border-border bg-bg-primary group-hover:border-accent group-hover:bg-accent flex h-12 w-12 items-center justify-center rounded-full border transition-all duration-300">
          <SocialIcon
            path={iconPath}
            size={20}
            className="text-accent group-hover:text-bg-primary transition-colors"
          />
        </div>
        <div className="border-border group-hover:border-accent group-hover:bg-accent flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300">
          <ArrowUpRight
            size={14}
            className="text-text-muted group-hover:text-bg-primary transition-colors"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="font-accent text-text-muted text-[9px] font-bold tracking-[0.38em] uppercase">
          {name}
        </span>
        {/* Stretched link: the whole card opens the profile. */}
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open WEFIK on ${name} (${handle}) in a new tab`}
          className="font-big text-text-primary group-hover:text-accent leading-tight font-black break-all transition-colors after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:outline-none"
          style={{ fontSize: "clamp(1.2rem, 2.5vw, 1.8rem)" }}
        >
          {handle}
        </a>
        <p className="font-body text-text-muted text-sm">{blurb}</p>
      </div>

      <button
        type="button"
        onClick={() => onCopy(id, handle)}
        aria-label={
          copied ? `${handle} copied` : `Copy ${name} handle ${handle}`
        }
        className={`font-accent relative z-10 inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2.5 text-[11px] font-bold tracking-[0.15em] uppercase transition-all duration-300 ${
          copied
            ? "border-accent-bright bg-accent-bright text-black"
            : "border-border text-text-muted hover:border-accent-bright hover:bg-accent-bright hover:text-black"
        }`}
      >
        {copied ? <Check size={13} /> : <Copy size={13} />}
        {copied ? "Copied" : "Copy handle"}
      </button>
    </li>
  );
}

export default function SocialsPage() {
  const pageRef = useRef(null);
  const gridRef = useRef(null);
  const { copiedId, copy } = useCopied();
  const copiedSocial = SOCIALS.find((s) => s.id === copiedId);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        ".s-label",
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.08 },
        0.15
      );
      tl.fromTo(
        ".s-hero .split-word",
        { yPercent: 115 },
        { yPercent: 0, duration: 1.1, stagger: 0.055 },
        0.25
      );
      tl.fromTo(
        ".s-pill",
        { scale: 0.75, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.65, ease: "back.out(1.8)" },
        0.7
      );
      tl.fromTo(
        ".s-icons",
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9 },
        0.85
      );
      tl.fromTo(
        ".s-divider",
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1,
          ease: "power2.inOut",
          transformOrigin: "left center",
        },
        0.9
      );
    },
    { scope: pageRef }
  );

  useGSAP(
    () => {
      gsap.fromTo(
        ".social-card",
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        }
      );
    },
    { scope: gridRef }
  );

  return (
    <main id="main"
      ref={pageRef}
      className="bg-bg-primary text-text-primary overflow-x-hidden"
    >
      <section className="relative flex min-h-[80vh] flex-col justify-between gap-16 px-5 pt-32 pb-12 md:px-10 md:pt-40 lg:px-16 lg:pt-48">
        <div
          className="font-big pointer-events-none absolute inset-x-0 top-10 leading-none font-black uppercase select-none"
          style={{
            fontSize: "clamp(5rem, 20vw, 20rem)",
            color: "var(--color-text-primary)",
            opacity: 0.03,
          }}
          aria-hidden
        >
          SOCIALS
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <span className="s-label font-accent text-text-muted text-[10px] font-bold tracking-[0.38em] uppercase opacity-0">
            Our Handles
          </span>
          <span className="s-label border-border font-accent text-text-muted rounded-full border px-4 py-1.5 text-[10px] font-bold tracking-[0.3em] uppercase opacity-0">
            Tap to open · Copy in one click
          </span>
        </div>

        <div className="relative z-10">
          <h1 className="sr-only">WEFIK social media handles</h1>
          <SplitWords
            text="Find Us"
            className="s-hero font-big text-text-primary leading-none font-black tracking-tight uppercase"
            style={{ fontSize: "clamp(3.8rem, 11vw, 11rem)" }}
          />
          <div className="flex flex-wrap items-end gap-3 md:gap-5">
            <SplitWords
              text="Everywhere"
              className="s-hero font-big text-text-primary leading-none font-black tracking-tight uppercase"
              style={{ fontSize: "clamp(3.8rem, 11vw, 11rem)" }}
            />
            <span className="s-pill bg-accent-bright font-accent mb-1.5 inline-block rounded-full px-5 py-2 text-xs font-black tracking-[0.3em] text-black uppercase opacity-0 md:mb-5 md:px-7 md:py-3 md:text-sm">
              @wefik
            </span>
          </div>
        </div>

        <div className="relative z-10 flex flex-col gap-5">
          <div
            className="s-divider bg-border h-px w-full"
            style={{ transformOrigin: "left" }}
          />
          <div className="s-icons flex flex-col gap-4 opacity-0 md:flex-row md:items-center md:justify-between">
            <span className="font-accent text-text-muted text-[9px] font-bold tracking-[0.38em] uppercase">
              Follow our journey
            </span>
            <ul className="flex flex-wrap gap-3">
              {SOCIALS.map(({ id, name, url, iconPath }) => (
                <li key={id}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`WEFIK on ${name}`}
                    title={name}
                    className="border-border text-text-muted hover:border-accent-bright hover:bg-accent-bright flex h-11 w-11 items-center justify-center rounded-full border transition-all duration-300 hover:-translate-y-0.5 hover:text-black"
                  >
                    <SocialIcon path={iconPath} size={18} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section ref={gridRef} className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
        <ul className="mx-auto grid max-w-7xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SOCIALS.map((social) => (
            <SocialCard
              key={social.id}
              social={social}
              copied={copiedId === social.id}
              onCopy={copy}
            />
          ))}
        </ul>
      </section>

      <p className="sr-only" aria-live="polite">
        {copiedSocial ? `${copiedSocial.handle} copied to clipboard` : ""}
      </p>

      <ContactCTA />
    </main>
  );
}
