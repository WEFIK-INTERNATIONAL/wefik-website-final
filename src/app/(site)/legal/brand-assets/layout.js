import { SEO, canonical } from "@/lib/seo";
import { ALL_ASSETS, BRAND, absoluteAsset, imageAddress } from "@/lib/brand";

const PATH = "/legal/brand-assets";
const DESCRIPTION =
  "Download official WEFIK logos — SVG, PNG, 3D mark, wordmark and banners — plus the brand colour codes, in one click. The press and partner asset library for WEFIK, the digital agency in Kolkata, India.";

export const metadata = {
  title: "Brand & Asset Library — WEFIK Logos, Colours and Banners",
  description: DESCRIPTION,
  keywords: [
    "wefik logo",
    "wefik logo png",
    "wefik logo svg",
    "wefik logo download",
    "wefik brand assets",
    "wefik press kit",
    "wefik media kit",
    "wefik brand colours",
    "wefik 3d logo",
    "wefik banner",
    "wefik icon",
    "wefik brand guidelines",
  ],
  alternates: { canonical: canonical(PATH) },
  openGraph: {
    type: "website",
    url: canonical(PATH),
    title: `Brand & Asset Library | ${SEO.siteName}`,
    description: DESCRIPTION,
    images: [
      {
        url: "/brand/wefik-banner-1200x630.png",
        width: 1200,
        height: 630,
        alt: "WEFIK brand banner: the logo and the line Real Life Genie of Your Idea",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `Brand & Asset Library | ${SEO.siteName}`,
    description: DESCRIPTION,
    images: ["/brand/wefik-banner-1200x630.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

// One ImageObject per asset. `license` and `acquireLicensePage` are what
// make Google Images show the licence details alongside the picture, so a
// search for "wefik logo" leads back to the terms on this page.
function imageSchema(asset) {
  const first = asset.files[0];
  const file = imageAddress(first);
  return {
    "@type": "ImageObject",
    "@id": `${SEO.domain}${PATH}/#${asset.id}`,
    name: `${SEO.siteName} — ${asset.name}`,
    alternateName: asset.alt,
    caption: asset.alt,
    description: `${asset.alt}. ${asset.use}.`,
    contentUrl: absoluteAsset(SEO.domain, file),
    url: `${SEO.domain}${PATH}#${asset.id}`,
    thumbnailUrl: absoluteAsset(SEO.domain, asset.preview),
    encodingFormat:
      first.mime ??
      (file.endsWith(".svg")
        ? "image/svg+xml"
        : file.endsWith(".webp")
          ? "image/webp"
          : file.endsWith(".ico")
            ? "image/x-icon"
            : "image/png"),
    ...(asset.width && asset.height
      ? { width: asset.width, height: asset.height }
      : {}),
    representativeOfPage: asset.id === "logo-h-dark",
    license: `${SEO.domain}${PATH}`,
    acquireLicensePage: `${SEO.domain}${PATH}`,
    creditText: SEO.siteName,
    copyrightNotice: `© ${BRAND.legalName}`,
    creator: { "@id": `${SEO.domain}/#organization` },
    copyrightHolder: { "@id": `${SEO.domain}/#organization` },
  };
}

export default function BrandAssetsLayout({ children }) {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["CollectionPage", "AboutPage"],
        "@id": `${SEO.domain}${PATH}/#webpage`,
        url: canonical(PATH),
        name: `Brand & Asset Library | ${SEO.siteName}`,
        description: DESCRIPTION,
        inLanguage: SEO.language,
        isPartOf: { "@id": `${SEO.domain}/#website` },
        about: { "@id": `${SEO.domain}/#organization` },
        publisher: { "@id": `${SEO.domain}/#organization` },
        primaryImageOfPage: { "@id": `${SEO.domain}${PATH}/#logo-h-dark` },
        breadcrumb: { "@id": `${SEO.domain}${PATH}/#breadcrumb` },
        mainEntity: { "@id": `${SEO.domain}${PATH}/#gallery` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${SEO.domain}${PATH}/#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SEO.domain },
          {
            "@type": "ListItem",
            position: 2,
            name: "Legal",
            item: canonical("/legal/imprint"),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "Brand & Asset Library",
            item: canonical(PATH),
          },
        ],
      },
      {
        "@type": "ImageGallery",
        "@id": `${SEO.domain}${PATH}/#gallery`,
        name: `${SEO.siteName} brand assets`,
        description: DESCRIPTION,
        url: canonical(PATH),
        numberOfItems: ALL_ASSETS.length,
        associatedMedia: ALL_ASSETS.map(imageSchema),
      },
      {
        // Restates the logo on this page so engines that read only one
        // document still find the canonical mark and its licence page.
        "@type": "Organization",
        "@id": `${SEO.domain}/#organization`,
        name: SEO.siteName,
        legalName: BRAND.legalName,
        url: SEO.domain,
        // Spelled out rather than referenced: a parser that does not resolve
        // @id still reads a usable logo, and the licence points back here.
        logo: {
          "@type": "ImageObject",
          url: `${SEO.domain}/brand/wefik-mark.svg`,
          contentUrl: `${SEO.domain}/brand/wefik-mark.svg`,
          license: `${SEO.domain}${PATH}`,
          acquireLicensePage: `${SEO.domain}${PATH}`,
        },
        image: `${SEO.domain}/brand/wefik-banner-1200x630.png`,
        slogan: BRAND.tagline,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      {children}
    </>
  );
}
