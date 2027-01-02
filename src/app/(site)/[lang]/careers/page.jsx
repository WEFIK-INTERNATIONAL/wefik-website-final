import Page from "../../careers/page";
import { metadata as en } from "../../careers/page";
import { setRequestLang, getT } from "@/i18n/server";
import { localizedMetadata } from "@/i18n/metadata";
export async function generateMetadata({ params }) {
  const { lang } = await params;
  setRequestLang(lang);
  const t = getT(lang);
  return localizedMetadata({
    lang,
    path: "/careers",
    en,
    title: t("meta.careers.title", ""),
    description: t("meta.careers.description", ""),
  });
}

export default async function LocalizedPage({ params }) {
  const { lang } = await params;
  setRequestLang(lang);
  return <Page />;
}
