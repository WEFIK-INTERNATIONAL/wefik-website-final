"use client";

import { usePathname } from "next/navigation";
import { DEFAULT_LANG, langFromPath, localizeHref } from "./config";
import { makeT } from "./t";
import bn from "./shell/bn.json";
import zh from "./shell/zh.json";
import hi from "./shell/hi.json";
import ar from "./shell/ar.json";
import es from "./shell/es.json";

// Words in the navigation, footer and shared buttons. Small enough to ship
// for every language, so the shell never flashes in English on a /bn page.
export const SHELL = { bn, zh, hi, ar, es };

export const shellT = (lang) =>
  makeT(lang === DEFAULT_LANG ? null : SHELL[lang]);

/** { t, lang, href } for the page's language, from the address. */
export function useShell() {
  const lang = langFromPath(usePathname() || "/");
  return { lang, t: shellT(lang), href: (h) => localizeHref(h, lang) };
}

/** One shell phrase, for server components that need a shared label. */
export function ShellText({ k, en }) {
  const { t } = useShell();
  return t(k, en);
}
