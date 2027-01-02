import { SEO, canonical } from "@/lib/seo";
import { LANGS, DEFAULT_LANG } from "./config";

const OG_LOCALE = {
  en: "en_IN",
  bn: "bn_IN",
  zh: "zh_CN",
  hi: "hi_IN",
  ar: "ar_AE",
  es: "es_ES",
};

/** The page's URL in a language. */
export const langUrl = (path, lang) =>
  canonical(
    lang === DEFAULT_LANG
      ? path === "/"
        ? ""
        : path
      : `/${lang}${path === "/" ? "" : path}`
  );

/** canonical + hreflang for a page that exists in every language. */
export function alternatesFor(path, lang = DEFAULT_LANG) {
  const languages = Object.fromEntries(
    LANGS.map((l) => [l.hreflang, langUrl(path, l.code)])
  );
  languages["x-default"] = langUrl(path, DEFAULT_LANG);
  return { canonical: langUrl(path, lang), languages };
}

const text = (v) =>
  typeof v === "string" ? v : (v?.absolute ?? v?.default ?? "");

/**
 * Metadata for the translated version of a page, built from the English
 * page's metadata with the language's title and description.
 */
export function localizedMetadata({ lang, path, en = {}, title, description }) {
  const enTitle = text(en.title);
  const t = title || enTitle;
  const d = description || en.description;
  const url = langUrl(path, lang);
  const absolute = typeof en.title === "object" && en.title?.absolute;
  return {
    ...en,
    title: absolute ? { absolute: t } : t,
    description: d,
    keywords: undefined,
    alternates: alternatesFor(path, lang),
    openGraph: {
      ...(en.openGraph || {}),
      url,
      locale: OG_LOCALE[lang],
      title: absolute ? t : `${t} | ${SEO.siteName}`,
      description: d,
    },
    twitter: {
      ...(en.twitter || {}),
      title: absolute ? t : `${t} | ${SEO.siteName}`,
      description: d,
    },
  };
}
