import Page from "../page";
import { metadata as en } from "../page";
import { setRequestLang, getT } from "@/i18n/server";
import { localizedMetadata } from "@/i18n/metadata";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  setRequestLang(lang);
  const t = getT(lang);
  return localizedMetadata({
    lang,
    path: "/",
    en,
    title: t("meta.home.title", ""),
    description: t("meta.home.description", ""),
  });
}

export default async function LocalizedPage({ params }) {
  const { lang } = await params;
  setRequestLang(lang);
  return <Page />;
}
