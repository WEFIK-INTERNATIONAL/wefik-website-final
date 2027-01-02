// The site's languages. English is the default and lives at the root (/);
// every other language lives under its own prefix (/bn, /zh, ...).
export const DEFAULT_LANG = "en";

export const LANGS = [
  {
    code: "en",
    label: "English",
    native: "English",
    hreflang: "en",
    dir: "ltr",
  },
  { code: "bn", label: "Bengali", native: "বাংলা", hreflang: "bn", dir: "ltr" },
  {
    code: "zh",
    label: "Chinese",
    native: "中文",
    hreflang: "zh-Hans",
    dir: "ltr",
  },
  { code: "hi", label: "Hindi", native: "हिन्दी", hreflang: "hi", dir: "ltr" },
  {
    code: "ar",
    label: "Arabic",
    native: "العربية",
    hreflang: "ar",
    dir: "rtl",
  },
  {
    code: "es",
    label: "Spanish",
    native: "Español",
    hreflang: "es",
    dir: "ltr",
  },
];

export const LANG_CODES = LANGS.map((l) => l.code);
export const PREFIXED_LANGS = LANG_CODES.filter((c) => c !== DEFAULT_LANG);

export const isLang = (code) => LANG_CODES.includes(code);
export const langInfo = (code) =>
  LANGS.find((l) => l.code === code) ?? LANGS[0];

// Pages that exist in every language. Links to anything else stay on the
// English page until a later wave translates it.
const TRANSLATED = [
  /^\/$/,
  /^\/(expertise|products|industries|solutions|locations)(\/[^/]+)?$/,
  /^\/(agency|contact|careers)$/,
];

export const isTranslatedPath = (path) => {
  const clean = (path.split(/[?#]/)[0] || "/").replace(/\/+$/, "") || "/";
  return TRANSLATED.some((re) => re.test(clean));
};

/** The language a path is in, from its first segment. */
export function langFromPath(pathname = "/") {
  const first = pathname.split("/")[1];
  return PREFIXED_LANGS.includes(first) ? first : DEFAULT_LANG;
}

/** The path without its language prefix: /bn/agency -> /agency. */
export function stripLang(pathname = "/") {
  const lang = langFromPath(pathname);
  if (lang === DEFAULT_LANG) return pathname || "/";
  return pathname.slice(lang.length + 1) || "/";
}

/**
 * A site link in the given language. Only internal paths of translated
 * pages get a prefix; anchors, external links and untranslated pages are
 * returned as they are.
 */
export function localizeHref(href, lang) {
  if (!href || lang === DEFAULT_LANG || typeof href !== "string") return href;
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  if (langFromPath(href) !== DEFAULT_LANG) return href;
  if (!isTranslatedPath(href)) return href;
  return href === "/" ? `/${lang}` : `/${lang}${href}`;
}

/** The same page in another language. */
export function switchLangPath(pathname, target) {
  const base = stripLang(pathname);
  if (target === DEFAULT_LANG) return base;
  return isTranslatedPath(base) ? localizeHref(base, target) : `/${target}`;
}

// Visitor's country -> the language we gently suggest. Only countries where
// one of our languages is the everyday language.
const COUNTRY_LANG = {
  BD: "bn",
  CN: "zh",
  TW: "zh",
  HK: "zh",
  MO: "zh",
  SG: "zh",
  SA: "ar",
  AE: "ar",
  EG: "ar",
  QA: "ar",
  KW: "ar",
  BH: "ar",
  OM: "ar",
  JO: "ar",
  IQ: "ar",
  MA: "ar",
  DZ: "ar",
  TN: "ar",
  LB: "ar",
  LY: "ar",
  SD: "ar",
  YE: "ar",
  SY: "ar",
  PS: "ar",
  ES: "es",
  MX: "es",
  AR: "es",
  CO: "es",
  CL: "es",
  PE: "es",
  VE: "es",
  EC: "es",
  GT: "es",
  CU: "es",
  BO: "es",
  DO: "es",
  HN: "es",
  PY: "es",
  SV: "es",
  NI: "es",
  CR: "es",
  PA: "es",
  UY: "es",
  PR: "es",
};

/**
 * Which language to suggest: the browser's own languages first (what the
 * visitor reads), then their country. Never English (they are already on it).
 */
export function suggestLang({ browserLangs = [], country = "" } = {}) {
  for (const raw of browserLangs) {
    const code = String(raw).toLowerCase().split("-")[0];
    if (code === DEFAULT_LANG) return null; // reads English first: leave it
    if (PREFIXED_LANGS.includes(code)) return code;
  }
  return COUNTRY_LANG[String(country).toUpperCase()] ?? null;
}
