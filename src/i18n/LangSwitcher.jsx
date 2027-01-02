"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Globe } from "lucide-react";
import { usePathname } from "next/navigation";
import { LANGS, langFromPath, switchLangPath } from "./config";
import { shellT } from "./shell";

// What the round button shows for each language.
const SHORT = { en: "EN", bn: "বাং", zh: "中", hi: "हि", ar: "ع", es: "ES" };
export const CHOICE_KEY = "wefik-lang";

const remember = (code) => {
  try {
    localStorage.setItem(CHOICE_KEY, code);
  } catch {}
};

/**
 * Language menu. Plain links (crawlable, and a full load swaps fonts and
 * direction cleanly); the same page opens in the chosen language.
 */
export function LangMenu({ className = "ls-list", onPick }) {
  const pathname = usePathname() || "/";
  const lang = langFromPath(pathname);
  return (
    <ul className={className}>
      {LANGS.map((l) => (
        <li key={l.code}>
          <a
            href={switchLangPath(pathname, l.code)}
            hrefLang={l.hreflang}
            lang={l.code}
            aria-current={l.code === lang ? "true" : undefined}
            onClick={() => {
              remember(l.code);
              onPick?.();
            }}
          >
            <span dir={l.dir}>{l.native}</span>
            {l.code !== "en" && <small lang="en">{l.label}</small>}
            {l.code === lang && <Check size={16} aria-hidden="true" />}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Round nav button with a drop-down of languages. */
export default function LangSwitcher() {
  const pathname = usePathname() || "/";
  const lang = langFromPath(pathname);
  const t = shellT(lang);
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return;
    const away = (e) => !box.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div className="ls" ref={box}>
      <button
        type="button"
        className="ls-btn"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={`${t("lang.label", "Language")}: ${LANGS.find((l) => l.code === lang)?.native}`}
        onClick={() => setOpen((v) => !v)}
      >
        <Globe size={15} aria-hidden="true" />
        <span lang={lang}>{SHORT[lang]}</span>
      </button>
      <div className={open ? "ls-drop is-open" : "ls-drop"}>
        <p className="ls-title">{t("lang.note", "Read in another language")}</p>
        <LangMenu onPick={() => setOpen(false)} />
      </div>
    </div>
  );
}
