"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Languages } from "lucide-react";
import {
  DEFAULT_LANG,
  langFromPath,
  langInfo,
  suggestLang,
  switchLangPath,
} from "./config";
import { shellT } from "./shell";
import { CHOICE_KEY } from "./LangSwitcher";

// A small, polite card on English pages: "This site is also in Bengali."
// Shown once; picking either button (or any language in the menu) means it
// never comes back. Never redirects on its own.
export default function LangSuggest() {
  const pathname = usePathname() || "/";
  const [lang, setLang] = useState(null);

  useEffect(() => {
    if (langFromPath(pathname) !== DEFAULT_LANG) return;
    let stored = null;
    try {
      stored = localStorage.getItem(CHOICE_KEY);
    } catch {}
    if (stored) return;
    let cancelled = false;
    const fromBrowser = suggestLang({
      browserLangs: navigator.languages || [],
    });
    const englishReader = (navigator.languages || [])[0]
      ?.toLowerCase()
      .startsWith("en");
    const show = (code) =>
      !cancelled && code && setTimeout(() => !cancelled && setLang(code), 1500);
    if (fromBrowser) show(fromBrowser);
    else if (!englishReader)
      fetch("/api/geo")
        .then((r) => (r.ok ? r.json() : {}))
        .then(({ country }) => show(suggestLang({ country })))
        .catch(() => {});
    return () => {
      cancelled = true;
    };
    // only on first arrival, not on every page change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!lang || langFromPath(pathname) !== DEFAULT_LANG) return null;
  const t = shellT(lang);
  const { dir } = langInfo(lang);
  const choose = (code) => {
    try {
      localStorage.setItem(CHOICE_KEY, code);
    } catch {}
  };

  return (
    <aside
      className="lsg"
      lang={lang}
      dir={dir}
      role="dialog"
      aria-live="polite"
      aria-label={t("lang.label", "Language")}
    >
      <p>
        <Languages size={20} aria-hidden="true" />
        {t("suggest.text", "")}
      </p>
      <div>
        <a href={switchLangPath(pathname, lang)} onClick={() => choose(lang)}>
          {t("suggest.switch", "")}
        </a>
        <button
          type="button"
          onClick={() => {
            choose(DEFAULT_LANG);
            setLang(null);
          }}
        >
          {t("suggest.stay", "")}
        </button>
      </div>
    </aside>
  );
}
