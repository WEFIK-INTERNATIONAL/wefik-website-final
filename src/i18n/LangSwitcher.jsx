"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import { usePathname } from "next/navigation";
import { LANGS, langFromPath, switchLangPath } from "./config";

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
export function LangMenu({ className = "ls-row", onPick }) {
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

/**
 * Phone menu: one row with the phone's own picker, instead of a wall of
 * buttons. Choosing a language opens the same page in it.
 */
export function LangSelect({ label }) {
  const pathname = usePathname() || "/";
  const lang = langFromPath(pathname);
  return (
    <label className="ls-select">
      <Globe size={18} aria-hidden="true" />
      <span>{label}</span>
      <span className="ls-select-box">
        <select
          value={lang}
          aria-label={label}
          onChange={(e) => {
            remember(e.target.value);
            window.location.assign(switchLangPath(pathname, e.target.value));
          }}
        >
          {LANGS.map((l) => (
            <option key={l.code} value={l.code} lang={l.code}>
              {l.native}
            </option>
          ))}
        </select>
        <ChevronDown size={16} aria-hidden="true" />
      </span>
    </label>
  );
}

/** Desktop: a slim row of languages at the foot of the Company menu. */
export function LangInline({ label }) {
  const pathname = usePathname() || "/";
  const lang = langFromPath(pathname);
  return (
    <div className="ls-inline">
      <p>
        <Globe size={14} aria-hidden="true" />
        {label}
      </p>
      <ul>
        {LANGS.map((l) => (
          <li key={l.code}>
            <a
              href={switchLangPath(pathname, l.code)}
              hrefLang={l.hreflang}
              lang={l.code}
              title={l.label}
              aria-current={l.code === lang ? "true" : undefined}
              onClick={() => remember(l.code)}
            >
              {l.native}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
