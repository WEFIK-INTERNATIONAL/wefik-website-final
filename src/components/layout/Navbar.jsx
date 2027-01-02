"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePagePath } from "@/hooks/usePagePath";
import { useLenis } from "lenis/react";
import {
  Briefcase,
  Building2,
  ChevronDown,
  Home,
  Layers,
  Menu,
  User,
  Mail,
  Package,
  Newspaper,
  Users,
  X,
} from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import { ThemeSwitcher } from "@/components/ui/ThemeSwitcher";
import Mark from "@/components/studio/Mark";
import { Cta } from "@/components/studio/ui";
import { useShell } from "@/i18n/shell";
import LangSwitcher, { LangMenu } from "@/i18n/LangSwitcher";
import { stripLang } from "@/i18n/config";

const COMPANY = [
  {
    key: "about",
    label: "About",
    href: "/agency",
    icon: User,
    note: "Who we are and how we got here",
  },
  {
    key: "blogs",
    label: "Blogs",
    href: "/blogs",
    icon: Newspaper,
    note: "Ideas on design, web and growth",
  },
  {
    key: "careers",
    label: "Careers",
    href: "/careers",
    icon: Users,
    note: "Work with us",
  },
  {
    key: "contact",
    label: "Contact",
    href: "/contact",
    icon: Mail,
    note: "Start a project or ask a question",
  },
];

const LINKS = [
  { key: "home", label: "Home", href: "/", icon: Home },
  { key: "work", label: "Work", href: "/works", icon: Briefcase },
  { key: "services", label: "Services", href: "/expertise", icon: Layers },
  { key: "products", label: "Products", href: "/products", icon: Package },
  { key: "company", label: "Company", icon: Building2, menu: "company" },
];

const isActive = (href, path) =>
  href === "/" ? path === "/" : path === href || path?.startsWith(`${href}/`);

const holds = (link, path) =>
  link.href
    ? isActive(link.href, path)
    : COMPANY.some((c) => isActive(c.href, path));

export default function Navbar() {
  const { t } = useShell();
  // Active links compare the page without its language prefix.
  const pathname = stripLang(usePagePath() || "/");
  const [drop, setDrop] = useState(null); // which dropdown is open
  const [sheet, setSheet] = useState(false);
  const [pill, setPill] = useState({ x: 0, w: 0, on: false });
  const items = useRef([]);
  const closeTimer = useRef(null);

  // Where the visitor just clicked: the pill moves at once instead of
  // waiting for the page wipe to finish loading the route.
  const [pending, setPending] = useState(null);
  const current = pending ?? pathname;
  const activeIndex = LINKS.findIndex((l) => holds(l, current));

  // Slide the white pill under the current link. Hover only tints.
  useLayoutEffect(() => {
    const place = () => {
      const el = items.current[activeIndex];
      setPill(
        el
          ? { x: el.offsetLeft, w: el.offsetWidth, on: true }
          : (p) => ({ ...p, on: false })
      );
    };
    place();
    // Web fonts change link widths after first paint.
    document.fonts?.ready.then(place);
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [activeIndex]);

  // The bar steps aside once the footer fills most of the screen.
  const [inFooter, setInFooter] = useState(false);
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      // looked up each time: the footer can be re-rendered under us
      const footer = document.querySelector("footer.ft");
      const next =
        !!footer &&
        footer.getBoundingClientRect().top < window.innerHeight * 0.3;
      setInFooter(next);
      if (next) setDrop(null);
    };
    const queue = () => {
      frame ||= requestAnimationFrame(check);
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [pathname]);

  // Close menus when the route changes (adjusting state during render).
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setSheet(false);
    setDrop(null);
    setPending(null);
  }

  // the page behind the phone menu must not scroll
  const lenis = useLenis();
  useEffect(() => {
    if (!sheet) return;
    lenis?.stop();
    return () => lenis?.start();
  }, [sheet, lenis]);

  useEffect(() => {
    if (!sheet && !drop) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setSheet(false);
      setDrop(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sheet, drop]);

  const openDrop = (name) => {
    clearTimeout(closeTimer.current);
    setDrop(name);
  };
  const closeDrop = () => {
    closeTimer.current = setTimeout(() => setDrop(null), 140);
  };

  // Each panel sits inside its own list item, so Tab moves from the trigger
  // into the panel and hover stays open while crossing to it.
  const panel = (name) => (
    <div
      className={drop === name ? "nb-drop is-open" : "nb-drop"}
      data-menu={name}
    >
      {COMPANY.map((c) => {
        const content = (
          <>
            <c.icon size={20} aria-hidden="true" />
            <span>
              {t(`nav.${c.key}`, c.label)}
              <small>{t(`nav.${c.key}.note`, c.note)}</small>
            </span>
          </>
        );
        return c.external ? (
          <a key={c.href} href={c.href}>
            {content}
          </a>
        ) : (
          <TransitionLink
            key={c.href}
            href={c.href}
            aria-current={isActive(c.href, pathname) ? "page" : undefined}
            onClick={() => setPending(c.href)}
          >
            {content}
          </TransitionLink>
        );
      })}
    </div>
  );

  const logo = (
    <TransitionLink
      href="/"
      className="nb-shape nb-logo"
      aria-label={t("nav.home.aria", "Wefik home")}
    >
      <Mark size={36} />
    </TransitionLink>
  );

  return (
    <header className={inFooter && !sheet ? "nb is-away" : "nb"}>
      <nav className="nb-row nb-desktop" aria-label="Main">
        {logo}
        <span className="nb-neck" aria-hidden="true" />
        <div className="nb-shape">
          <ul className="nb-track">
            <li
              aria-hidden="true"
              className="nb-pill"
              style={{
                width: pill.w,
                transform: `translateX(${pill.x}px)`,
                opacity: pill.on ? 1 : 0,
              }}
            />
            {LINKS.map((l, i) => {
              const inner = (
                <>
                  {activeIndex === i && <l.icon size={16} aria-hidden="true" />}
                  {t(`nav.${l.key}`, l.label)}
                  {l.menu && (
                    <ChevronDown
                      className="nb-caret"
                      size={14}
                      aria-hidden="true"
                    />
                  )}
                </>
              );
              const shared = {
                className: activeIndex === i ? "nb-link is-on" : "nb-link",
                "aria-expanded": l.menu ? drop === l.menu : undefined,
              };
              return (
                <li
                  key={l.label}
                  className={l.menu ? "nb-item nb-has-drop" : "nb-item"}
                  data-active={activeIndex === i || undefined}
                  ref={(el) => (items.current[i] = el)}
                  onMouseEnter={l.menu ? () => openDrop(l.menu) : undefined}
                  onMouseLeave={l.menu ? closeDrop : undefined}
                  onFocus={() => (l.menu ? openDrop(l.menu) : setDrop(null))}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget))
                      setDrop(null);
                  }}
                >
                  {l.href ? (
                    <TransitionLink
                      href={l.href}
                      aria-current={activeIndex === i ? "page" : undefined}
                      onClick={() => setPending(l.href)}
                      {...shared}
                    >
                      {inner}
                    </TransitionLink>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openDrop(l.menu)}
                      {...shared}
                    >
                      {inner}
                    </button>
                  )}
                  {l.menu && panel(l.menu)}
                </li>
              );
            })}
          </ul>
        </div>
        <span className="nb-neck" aria-hidden="true" />
        <div className="nb-shape nb-theme">
          <ThemeSwitcher />
        </div>
        <span className="nb-neck" aria-hidden="true" />
        <div className="nb-shape nb-lang">
          <LangSwitcher />
        </div>
        <span className="nb-neck" aria-hidden="true" />
        <div className="nb-shape nb-cta">
          <Cta label={t("nav.bookCall", "Book a call")} />
        </div>
      </nav>

      <div className="nb-row nb-mobile">
        {logo}
        <span className="nb-neck" aria-hidden="true" />
        <div className="nb-shape">
          <button
            type="button"
            className="nb-link"
            aria-expanded={sheet}
            aria-controls="nav-sheet"
            onClick={() => setSheet((v) => !v)}
          >
            {t("nav.menu", "Menu")}
            {sheet ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
        <span className="nb-neck" aria-hidden="true" />
        <div className="nb-shape nb-theme">
          <ThemeSwitcher />
        </div>
      </div>

      <div
        id="nav-sheet"
        className={sheet ? "nb-sheet nb-mobile is-open" : "nb-sheet nb-mobile"}
        style={{ flexDirection: "column" }}
        data-lenis-prevent
      >
        {[...LINKS.filter((l) => l.href), null, ...COMPANY].map((l) =>
          l?.external ? (
            <a key={l.href} href={l.href} onClick={() => setSheet(false)}>
              <l.icon size={18} aria-hidden="true" />
              {l.label}
            </a>
          ) : l ? (
            <TransitionLink
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href, pathname) ? "page" : undefined}
              onClick={() => setSheet(false)}
            >
              <l.icon size={18} aria-hidden="true" />
              {t(`nav.${l.key}`, l.label)}
            </TransitionLink>
          ) : (
            <p key="company" className="nb-group">
              {t("nav.company", "Company")}
            </p>
          )
        )}
        <p className="nb-group">{t("lang.label", "Language")}</p>
        <div style={{ padding: "6px 10px" }}>
          <LangMenu className="ls-row" onPick={() => setSheet(false)} />
        </div>
        <div style={{ padding: "12px 6px 4px", display: "flex" }}>
          <Cta />
        </div>
      </div>
    </header>
  );
}
