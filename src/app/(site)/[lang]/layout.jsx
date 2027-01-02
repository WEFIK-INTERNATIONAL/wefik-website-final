import { notFound } from "next/navigation";
import { PREFIXED_LANGS, isLang, langInfo } from "@/i18n/config";
import { setRequestLang, pickDict } from "@/i18n/server";
import { LangProvider } from "@/i18n/client";
import { fontVars } from "@/i18n/fonts";
import LangHtml from "@/i18n/LangHtml";

export const dynamicParams = false;
export function generateStaticParams() {
  return PREFIXED_LANGS.map((lang) => ({ lang }));
}

// Strings the browser-side parts of translated pages need; everything else
// is rendered on the server and never shipped as a dictionary.
const CLIENT_KEYS = ["client."];

export default async function LangLayout({ children, params }) {
  const { lang } = await params;
  if (!isLang(lang) || lang === "en") notFound();
  setRequestLang(lang);
  const { dir } = langInfo(lang);
  const vars = fontVars(lang);
  // Set before first paint, so the page never flashes in the wrong
  // direction or font; LangHtml keeps it right during navigation.
  const boot = `(function(d){d.lang=${JSON.stringify(lang)};d.dir=${JSON.stringify(dir)};var v=${JSON.stringify(vars)};for(var k in v)d.style.setProperty(k,v[k]);})(document.documentElement)`;
  return (
    <LangProvider lang={lang} dict={pickDict(lang, CLIENT_KEYS)}>
      {/* Search engines that read the raw page (Bing) learn its language here. */}
      <meta httpEquiv="content-language" content={lang} />
      <script dangerouslySetInnerHTML={{ __html: boot }} />
      <LangHtml lang={lang} dir={dir} vars={vars} />
      <div lang={lang} dir={dir} style={vars}>
        {children}
      </div>
    </LangProvider>
  );
}
