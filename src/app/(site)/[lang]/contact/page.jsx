import Page from "../../contact/page";
import { metadata as en } from "../../contact/layout";
import { setRequestLang, getT } from "@/i18n/server";
import { localizedMetadata } from "@/i18n/metadata";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  setRequestLang(lang);
  const t = getT(lang);
  return localizedMetadata({
    lang,
    path: "/contact",
    en,
    title: t("meta.contact.title", ""),
    description: t("meta.contact.description", ""),
  });
}

export default async function LocalizedPage({ params }) {
  const { lang } = await params;
  setRequestLang(lang);
  return <Page />;
}
