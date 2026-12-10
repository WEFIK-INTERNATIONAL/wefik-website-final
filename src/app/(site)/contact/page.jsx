"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, ArrowUpRight, MapPin, Mail, Phone } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import SplitWords from "@/components/ui/SplitWords";
import ContactCTA from "@/components/ui/ContactCTA";
import { SOCIALS } from "@/lib/socials";
import LeadForm from "@/components/ui/LeadForm";
import { SEO, officeLine, officeMapUrl } from "@/lib/seo";

const channels = [
  {
    label: "Email Us",
    value: "info@wefik.in",
    sub: "We reply within 24 hours",
    href: "mailto:info@wefik.in",
    icon: Mail,
  },
  {
    label: "Call Us",
    value: "+91 96096 53522",
    sub: "Mon – Fri, 10am – 7pm IST",
    href: "tel:+919609653522",
    icon: Phone,
  },
  {
    label: "Find Us",
    value: "Kolkata, India",
    sub: SEO.offices.map((o) => `${o.label}: ${officeLine(o)}`),
    href: officeMapUrl(SEO.offices[0]),
    icon: MapPin,
  },
];

const socials = SOCIALS.map(({ name, url }) => ({ label: name, href: url }));

export default function ContactPage() {
  const pageRef = useRef(null);
  const channelsRef = useRef(null);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(
        ".c-label",
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.08 },
        0.15
      );
      tl.fromTo(
        ".c-hero .split-word",
        { yPercent: 115 },
        { yPercent: 0, duration: 1.1, stagger: 0.055 },
        0.25
      );
      tl.fromTo(
        ".c-pill",
        { scale: 0.75, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.65, ease: "back.out(1.8)" },
        0.7
      );
      tl.fromTo(
        ".c-email",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9 },
        0.85
      );
      tl.fromTo(
        ".c-divider",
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
        ".channel-item",
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: {
            trigger: channelsRef.current,
            start: "top 80%",
            toggleActions: "play none none none",
          },
        }
      );
      gsap.fromTo(
        ".socials-label",
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".socials-row",
            start: "top 85%",
            toggleActions: "play none none none",
          },
        }
      );
      gsap.fromTo(
        ".social-btn",
        { scale: 0.8, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.5,
          ease: "back.out(1.6)",
          stagger: 0.08,
          scrollTrigger: {
            trigger: ".socials-row",
            start: "top 83%",
            toggleActions: "play none none none",
          },
        }
      );
    },
    { scope: channelsRef }
  );

  return (
    <main id="main"
      ref={pageRef}
      className="bg-bg-primary text-text-primary overflow-x-hidden"
    >
      <section className="relative flex min-h-[90vh] flex-col justify-between px-5 pt-32 pb-16 md:px-10 md:pt-40 lg:px-16 lg:pt-48">
        <div
          className="font-big pointer-events-none absolute inset-x-0 top-10 leading-none font-black uppercase select-none"
          style={{
            fontSize: "clamp(5rem, 20vw, 20rem)",
            color: "var(--color-text-primary)",
            opacity: 0.03,
          }}
          aria-hidden
        >
          CONTACT
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <span className="c-label font-accent text-text-muted text-[10px] font-bold tracking-[0.38em] uppercase opacity-0">
            Get in Touch
          </span>
          <span className="c-label border-border font-accent text-text-muted rounded-full border px-4 py-1.5 text-[10px] font-bold tracking-[0.3em] uppercase opacity-0">
            Replies within 24h
          </span>
        </div>

        <div className="relative z-10">
          <h1 className="sr-only">
            Contact WEFIK, a web design and development agency in Kolkata
          </h1>
          <SplitWords
            text="Let's Make"
            className="c-hero font-big text-text-primary leading-none font-black tracking-tight uppercase"
            style={{ fontSize: "clamp(3.8rem, 11vw, 11rem)" }}
          />
          <div className="flex flex-wrap items-end gap-3 md:gap-5">
            <SplitWords
              text="Something"
              className="c-hero font-big text-text-primary leading-none font-black tracking-tight uppercase"
              style={{ fontSize: "clamp(3.8rem, 11vw, 11rem)" }}
            />
            <span className="c-pill bg-accent-bright font-accent mb-1.5 inline-block rounded-full px-5 py-2 text-xs font-black tracking-[0.3em] text-black uppercase opacity-0 md:mb-5 md:px-7 md:py-3 md:text-sm">
              Real.
            </span>
          </div>
        </div>

        <div className="relative z-10 flex flex-col gap-5">
          <div
            className="c-divider bg-border h-px w-full opacity-100"
            style={{ transformOrigin: "left" }}
          />
          <div className="c-email flex flex-col gap-1 opacity-0 md:flex-row md:items-center md:justify-between">
            <span className="font-accent text-text-muted text-[9px] font-bold tracking-[0.38em] uppercase">
              Drop us a line anytime
            </span>
            <a
              href="mailto:info@wefik.in"
              className="group hover:text-accent inline-flex items-center gap-3 transition-colors"
            >
              <span
                className="font-big leading-none font-black tracking-tight"
                style={{ fontSize: "clamp(1.8rem, 4vw, 4rem)" }}
              >
                info@wefik.in
              </span>
              <ArrowUpRight
                className="text-accent shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                style={{
                  width: "clamp(20px, 3vw, 36px)",
                  height: "clamp(20px, 3vw, 36px)",
                }}
              />
            </a>
          </div>
        </div>
      </section>

      <section
        id="enquire"
        className="scroll-mt-28 px-5 pt-20 md:px-10 md:pt-28 lg:px-16"
      >
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <span className="font-accent text-text-muted text-[9px] font-bold tracking-[0.38em] uppercase">
              Start a project
            </span>
            <h2
              className="font-big text-text-primary mt-4 mb-6 leading-none font-black tracking-tight uppercase"
              style={{ fontSize: "clamp(2rem, 4.5vw, 3.75rem)" }}
            >
              Tell us what you need
            </h2>
            <p className="font-body text-text-muted leading-relaxed">
              Share a few details about your project and we&apos;ll get back to
              you within 24 hours with next steps.
            </p>
          </div>
          <LeadForm source="/contact" />
        </div>
      </section>

      <section
        ref={channelsRef}
        className="px-5 py-20 md:px-10 md:py-28 lg:px-16"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-16">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {channels.map(({ label, value, sub, href, icon: Icon }, i) => (
              <a
                key={i}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="channel-item group border-border bg-bg-card hover:border-accent/40 relative flex flex-col justify-between gap-8 overflow-hidden rounded-3xl border p-7 opacity-0 transition-all duration-500 hover:shadow-[0_20px_60px_-10px_rgba(0,0,0,0.08)] md:p-8"
              >
                <div className="border-border bg-bg-primary group-hover:border-accent group-hover:bg-accent flex h-11 w-11 items-center justify-center rounded-full border transition-all duration-300">
                  <Icon
                    size={18}
                    className="text-accent group-hover:text-bg-primary transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <span className="font-accent text-text-muted text-[9px] font-bold tracking-[0.38em] uppercase">
                    {label}
                  </span>
                  <div
                    className={`font-big text-text-primary leading-tight font-black ${
                      value.includes("@") ? "" : "uppercase"
                    }`}
                    style={{ fontSize: "clamp(1.2rem, 2.5vw, 1.8rem)" }}
                  >
                    {value}
                  </div>
                  {[].concat(sub).map((line) => (
                    <p key={line} className="font-body text-text-muted text-sm">
                      {line}
                    </p>
                  ))}
                </div>

                <div className="border-border group-hover:border-accent group-hover:bg-accent flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300">
                  <ArrowUpRight
                    size={14}
                    className="text-text-muted group-hover:text-bg-primary transition-colors"
                  />
                </div>
              </a>
            ))}
          </div>

          <div className="socials-row flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <span className="socials-label font-accent text-text-muted text-[9px] font-bold tracking-[0.4em] uppercase opacity-0">
              Follow our journey
            </span>
            <div className="flex flex-wrap gap-3">
              {socials.map(({ label, href }, i) => (
                <a
                  key={i}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="social-btn group border-border text-text-muted hover:border-accent-bright hover:bg-accent-bright font-accent inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-[11px] font-bold tracking-[0.15em] uppercase opacity-0 transition-all duration-300 hover:text-black"
                >
                  {label}
                  <ArrowUpRight size={12} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ContactCTA />
    </main>
  );
}
