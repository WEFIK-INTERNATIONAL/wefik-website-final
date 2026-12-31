"use client";

import { useEffect, useRef } from "react";
import TransitionLink from "@/components/ui/TransitionLink";
import { useLenis } from "lenis/react";
import Closer, { PINNED } from "@/components/studio/Closer";
import DotWord from "@/components/studio/DotWord";
import { Cta } from "@/components/studio/ui";
import { SOCIALS, LINKS_HUB } from "@/lib/socials";
import { AMBITIONBOX } from "@/lib/ambitionbox";
import { UDYAM, STARTUP_INDIA } from "@/lib/registrations";
import MsmeMark from "@/components/ui/MsmeMark";
import { PORTAL_ENABLED, PORTAL_LOGIN_HREF } from "@/lib/portal/url";
import { SEO, officeLine, officeMapUrl } from "@/lib/seo";
import { ScrollTrigger } from "@/lib/gsap";

const COLUMNS = [
  {
    title: "Studio",
    links: [
      ["Work", "/works"],
      ["Services", "/expertise"],
      ["About", "/agency"],
      ["Products", "/products"],
      ["Blogs", "/blogs"],
      ["Careers", "/careers"],
      ["Contact", "/contact"],
      ["Socials", "/socials"],
      ["AI Instructions", "/ai-instructions"],
    ],
  },
  {
    title: "Services",
    links: [
      ["Web Design", "/expertise/web-design"],
      ["Web Development", "/expertise/web-development"],
      ["Site Maintenance", "/expertise/website-maintenance"],
      ["Digital Marketing", "/expertise/digital-marketing"],
      ["WebMCP", "/expertise/webmcp-development"],
      ["SEO Services", "/seo"],
      ["Industries", "/industries"],
      ["Solutions", "/solutions"],
      ["Free Website Audit", "/free-website-audit"],
    ],
  },
  {
    title: "Legal",
    links: [
      ["Privacy Policy", "/legal/privacy-policy"],
      ["Terms of Service", "/legal/terms"],
      ["Refund Policy", "/legal/refund-cancellation-policy"],
      ["Cookie Policy", "/legal/cookiepolicy"],
      ["Data Protection", "/legal/data-protection"],
      ["Imprint", "/legal/imprint"],
      ["Brand & Asset Library", "/legal/brand-assets"],
      ["Verify a Document", "/verify"],
      ["Report a Security Issue", "/security"],
    ],
  },
];

export default function Footer() {
  const lenis = useLenis();
  const toTop = () =>
    lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: "smooth" });

  // Sticky-footer reveal: the contents lag 45% behind the footer, so they are
  // uncovered as it slides up and settle when the page reaches the end.
  const footer = useRef(null);
  useEffect(() => {
    const el = footer.current;
    const inner = el.firstElementChild;
    const media = window.matchMedia(PINNED);
    let st;
    const stop = () => {
      st?.kill();
      st = null;
      inner.style.transform = "";
    };
    const paint = (self) => {
      const lag = -0.45 * (1 - self.progress) * window.innerHeight;
      inner.style.transform = `translate3d(0, ${lag}px, 0)`;
    };
    const start = () => {
      stop();
      if (!media.matches) return;
      st = ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "top top",
        onUpdate: paint,
        onRefresh: paint,
      });
      paint(st);
    };
    start();
    media.addEventListener("change", start);
    return () => {
      media.removeEventListener("change", start);
      stop();
    };
  }, []);

  return (
    <>
      <Closer />
      <footer className="ft on-dark" ref={footer}>
        <div className="ft-inner">
          <div className="wrap">
            <div className="ft-cols">
              <address>
                <a href={`mailto:${SEO.contact.email}`}>{SEO.contact.email}</a>
                <a href={`tel:${SEO.contact.phone}`}>
                  {SEO.contact.phoneDisplay}
                </a>
                <a
                  href={officeMapUrl(SEO.offices[0])}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {officeLine(SEO.offices[0])}
                </a>
                <div>
                  <Cta />
                </div>
              </address>
              {COLUMNS.map((c) => (
                <div key={c.title}>
                  <h3>{c.title}</h3>
                  <ul>
                    {c.links.map(([name, href]) => (
                      <li key={href}>
                        <TransitionLink href={href}>{name}</TransitionLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div>
                <h3>Connect</h3>
                <ul>
                  {SOCIALS.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer">
                        {s.name} ↗
                      </a>
                    </li>
                  ))}
                  <li>
                    <a
                      href={LINKS_HUB.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {LINKS_HUB.name} ↗
                    </a>
                  </li>
                  <li>
                    <a
                      href={AMBITIONBOX.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {AMBITIONBOX.name} ↗
                    </a>
                  </li>
                </ul>
              </div>
            </div>
            <div className="ft-reg">
              <MsmeMark height={16} />
              <span>
                {UDYAM.label} · Udyam {UDYAM.number}
              </span>
              <span className="ft-reg-sep" aria-hidden="true" />
              <a
                href={STARTUP_INDIA.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={STARTUP_INDIA.label}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={STARTUP_INDIA.logo}
                  alt=""
                  width={STARTUP_INDIA.logoSize[0]}
                  height={STARTUP_INDIA.logoSize[1]}
                  className="h-[18px] w-auto"
                />
              </a>
            </div>
            <div className="ft-bottom">
              <span>
                © {new Date().getFullYear()} Wefik. All rights reserved.
              </span>
              {PORTAL_ENABLED && <a href={PORTAL_LOGIN_HREF}>Team login</a>}
              <button type="button" onClick={toTop}>
                Back to top ↑
              </button>
            </div>
          </div>
          <DotWord />
        </div>
      </footer>
    </>
  );
}
