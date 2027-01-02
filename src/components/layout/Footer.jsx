"use client";

import { useEffect, useRef } from "react";
import TransitionLink from "@/components/ui/TransitionLink";
import { useLenis } from "lenis/react";
import Closer, { PINNED } from "@/components/studio/Closer";
import DotWord from "@/components/studio/DotWord";
import { Cta } from "@/components/studio/ui";
import { SOCIALS, LINKS_HUB } from "@/lib/socials";
import { AMBITIONBOX } from "@/lib/ambitionbox";
import { UDYAM } from "@/lib/registrations";
import MsmeMark from "@/components/ui/MsmeMark";
import { PORTAL_ENABLED, PORTAL_LOGIN_HREF } from "@/lib/portal/url";
import { SEO, officeLine, officeMapUrl } from "@/lib/seo";
import { ScrollTrigger } from "@/lib/gsap";
import { useShell } from "@/i18n/shell";
import { LangMenu } from "@/i18n/LangSwitcher";

const COLUMNS = [
  {
    key: "studio",
    title: "Studio",
    links: [
      ["Work", "/works", "work"],
      ["Services", "/expertise", "services"],
      ["About", "/agency", "about"],
      ["Products", "/products", "products"],
      ["Blogs", "/blogs", "blogs"],
      ["Careers", "/careers", "careers"],
      ["Contact", "/contact", "contact"],
      ["Socials", "/socials", "socials"],
      ["AI Instructions", "/ai-instructions", "ai"],
    ],
  },
  {
    key: "services",
    title: "Services",
    links: [
      ["Web Design", "/expertise/web-design", "webDesign"],
      ["Web Development", "/expertise/web-development", "webDev"],
      ["Site Maintenance", "/expertise/website-maintenance", "maintenance"],
      ["Digital Marketing", "/expertise/digital-marketing", "marketing"],
      ["WebMCP", "/expertise/webmcp-development", "webmcp"],
      ["SEO Services", "/seo", "seo"],
      ["Industries", "/industries", "industries"],
      ["Solutions", "/solutions", "solutions"],
      ["Free Website Audit", "/free-website-audit", "audit"],
    ],
  },
  {
    key: "legal",
    title: "Legal",
    links: [
      ["Privacy Policy", "/legal/privacy-policy", "privacy"],
      ["Terms of Service", "/legal/terms", "terms"],
      ["Refund Policy", "/legal/refund-cancellation-policy", "refund"],
      ["Cookie Policy", "/legal/cookiepolicy", "cookie"],
      ["Data Protection", "/legal/data-protection", "data"],
      ["Imprint", "/legal/imprint", "imprint"],
      ["Brand & Asset Library", "/legal/brand-assets", "brand"],
      ["Verify a Document", "/verify", "verify"],
      ["Report a Security Issue", "/security", "security"],
    ],
  },
];

export default function Footer() {
  const { t } = useShell();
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
                <a href={`mailto:${SEO.contact.email}`} dir="ltr">
                  {SEO.contact.email}
                </a>
                <a href={`tel:${SEO.contact.phone}`} dir="ltr">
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
                  <h3>{t(`ft.${c.key}`, c.title)}</h3>
                  <ul>
                    {c.links.map(([name, href, key]) => (
                      <li key={href}>
                        <TransitionLink href={href}>
                          {t(`ft.l.${key}`, name)}
                        </TransitionLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div>
                <h3>{t("ft.connect", "Connect")}</h3>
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
            <nav className="ft-langs" aria-label={t("lang.label", "Language")}>
              <LangMenu className="ls-row" />
            </nav>
            <div className="ft-reg">
              <MsmeMark height={16} />
              <span>
                {t("ft.reg", UDYAM.label)} ·{" "}
                <bdi dir="ltr">Udyam {UDYAM.number}</bdi>
              </span>
            </div>
            <div className="ft-bottom">
              <span>
                © {new Date().getFullYear()} Wefik.{" "}
                {t("ft.rights", "All rights reserved.")}
              </span>
              {PORTAL_ENABLED && (
                <a href={PORTAL_LOGIN_HREF} rel="nofollow">
                  {t("ft.login", "Team login")}
                </a>
              )}
              <button type="button" onClick={toTop}>
                {t("ft.top", "Back to top ↑")}
              </button>
            </div>
          </div>
          <DotWord />
        </div>
      </footer>
    </>
  );
}
