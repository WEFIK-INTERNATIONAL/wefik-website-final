import Page from "../../expertise/page";
import { metadata as en } from "../../expertise/layout";
import { setRequestLang, getT } from "@/i18n/server";
import { localizedMetadata } from "@/i18n/metadata";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  setRequestLang(lang);
  const t = getT(lang);
  return localizedMetadata({
    lang,
    path: "/expertise",
    en,
    title: t("meta.expertise.title", ""),
    description: t("meta.expertise.description", ""),
  });
}

export default async function LocalizedPage({ params }) {
  const { lang } = await params;
  setRequestLang(lang);
  return <Page />;
}
