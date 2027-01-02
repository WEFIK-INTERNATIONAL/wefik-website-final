import Page, { metadata as en } from "../../solutions/page";
import { setRequestLang, getT } from "@/i18n/server";
import { localizedMetadata } from "@/i18n/metadata";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  setRequestLang(lang);
  const t = getT(lang);
  return localizedMetadata({
    lang,
    path: "/solutions",
    en,
    title: t("meta.solutions.title", ""),
    description: t("meta.solutions.description", ""),
  });
}

export default async function LocalizedPage({ params }) {
  const { lang } = await params;
  setRequestLang(lang);
  return <Page />;
}
