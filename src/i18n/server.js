import "server-only";
import { cache } from "react";
import { DEFAULT_LANG, isLang, localizeHref } from "./config";
import { makeT } from "./t";
import bn from "./messages/bn.json";
import zh from "./messages/zh.json";
import hi from "./messages/hi.json";
import ar from "./messages/ar.json";
import es from "./messages/es.json";

const DICTS = { bn, zh, hi, ar, es };

// The language of the page being rendered, set once by each /[lang] page so
// every server component in that render can read it. English pages never
// set it, so they stay English.
const store = cache(() => ({ lang: DEFAULT_LANG }));

export function setRequestLang(lang) {
  store().lang = isLang(lang) ? lang : DEFAULT_LANG;
}

export const getLang = () => store().lang;

export const getDict = (lang = getLang()) => DICTS[lang] ?? null;

/** Server components: const t = getT(); t("home.hero.title", "English"). */
export function getT(lang = getLang()) {
  return makeT(getDict(lang));
}

/** A link in the current page's language. */
export const lhref = (href, lang = getLang()) => localizeHref(href, lang);

/** Only the keys under these prefixes, for the browser. */
export function pickDict(lang, prefixes) {
  const dict = getDict(lang);
  if (!dict) return {};
  const out = {};
  for (const k of Object.keys(dict)) {
    if (prefixes.some((p) => k.startsWith(p))) out[k] = dict[k];
  }
  return out;
}
