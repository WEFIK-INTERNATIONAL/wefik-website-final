import Page, {
  generateStaticParams as enParams,
  generateMetadata as enMetadata,
} from "../../../products/[slug]/page";
import { setRequestLang } from "@/i18n/server";
import { localizedMetadata } from "@/i18n/metadata";
import { getLocalizedProduct as getItem } from "@/i18n/content";

export const dynamicParams = false;
export const generateStaticParams = enParams;

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  setRequestLang(lang);
  const en = await enMetadata({ params: Promise.resolve({ slug }) });
  const item = getItem(slug, lang);
  return localizedMetadata({
    lang,
    path: "/products/" + slug,
    en,
    title: item?.metaTitle,
    description: item?.metaDescription,
  });
}

export default async function LocalizedPage({ params }) {
  const { lang, slug } = await params;
  setRequestLang(lang);
  return <Page params={Promise.resolve({ slug })} />;
}
