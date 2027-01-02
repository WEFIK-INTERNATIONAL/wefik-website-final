import { Layers, Rocket, Wrench } from "lucide-react";
import { alternatesFor } from "@/i18n/metadata";
import TransitionLink from "@/components/ui/TransitionLink";
import ContactCTA from "@/components/ui/ContactCTA";
import ProductLogo from "@/components/products/ProductLogo";
import ProductCard from "@/components/products/ProductCard";
import WefikWorldBanner from "@/components/products/WefikWorldBanner";
import { More } from "@/components/studio/ui";
import CatalogCard from "@/components/products/CatalogCard";
import { PRODUCTS } from "@/lib/products";
import { getWefikCatalog, buildProductCards } from "@/lib/wefik-catalog";
import { SEO, canonical } from "@/lib/seo";
import { localizedProducts } from "@/i18n/content";
import { getT } from "@/i18n/server";
import { m } from "@/i18n/t";

const URL = canonical("/products");
// Six products get a featured card; every WEFIK product is listed below them,
// read from the WEFIK World catalog.
const SHOWN = ["weclip", "tillivo", "wefik-hrms", "zueat", "wefu", "kuracode"];
const ALL_PRODUCTS_URL = "https://www.wefik.world/";
const DESCRIPTION =
  "Explore WEFIK's own software products: WeClip AI video editing, Tillivo billing, WEFIK HRMS, ZuEat, WeFu AI chatbot, Kuracode and WordPress plugins.";

export const metadata = {
  title: { absolute: `Products by WEFIK — Our Software & Product Ecosystem` },
  description: DESCRIPTION,
  keywords: [
    "WEFIK products",
    "WEFIK software",
    ...PRODUCTS.map((p) => p.name),
    "software products India",
    "SaaS products Kolkata",
  ],
  alternates: alternatesFor("/products"),
  openGraph: {
    type: "website",
    url: URL,
    title: `Products by ${SEO.siteName}`,
    description: DESCRIPTION,
    images: [
      {
        url: SEO.ogImage.url,
        width: 1200,
        height: 630,
        alt: "WEFIK Products",
      },
    ],
  },
};

const WHY = [
  [
    Rocket,
    m("products.why.owned.title", "Built and owned by WEFIK"),
    m(
      "products.why.owned.text",
      "Every product is designed, developed and run by our own team."
    ),
  ],
  [
    Wrench,
    m("products.why.real.title", "Solving real problems"),
    m(
      "products.why.real.text",
      "Each one started from a real, everyday problem we wanted to fix."
    ),
  ],
  [
    Layers,
    m("products.why.eco.title", "One growing ecosystem"),
    m(
      "products.why.eco.text",
      "Productivity, AI, business and WordPress tools that keep growing."
    ),
  ],
];

const schema = [
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${URL}/#webpage`,
    url: URL,
    name: `Products by ${SEO.siteName}`,
    description: DESCRIPTION,
    isPartOf: { "@id": `${SEO.domain}/#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: PRODUCTS.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: canonical(`/products/${p.slug}`),
        name: p.name,
      })),
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SEO.domain },
      { "@type": "ListItem", position: 2, name: "Products", item: URL },
    ],
  },
];

export const revalidate = 86400;

function Group({ title, count, note, items }) {
  return (
    <div className="mt-12 first:mt-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-text-primary text-2xl font-semibold tracking-tight">
          {title}{" "}
          <span className="text-text-subtle font-normal">({count})</span>
        </h3>
        {note && <p className="text-text-subtle text-sm">{note}</p>}
      </div>
      <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((p) => (
          <li key={p.slug}>
            <CatalogCard p={p} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function ProductsPage() {
  const t = getT();
  const products = localizedProducts();
  const all = buildProductCards(await getWefikCatalog());
  const live = all.filter((p) => p.live);
  const upcoming = all.filter((p) => !p.live);
  const shown = SHOWN.map((slug) =>
    products.find((p) => p.slug === slug)
  ).filter(Boolean);
  return (
    <main
      id="main"
      className="bg-bg-primary text-text-primary overflow-x-hidden"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <section className="px-5 pt-32 pb-16 md:px-10 md:pt-40 lg:px-16 lg:pt-48">
        <div className="mx-auto max-w-7xl">
          <span className="bg-accent-bright font-accent inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[10px] font-bold tracking-[0.3em] text-black uppercase">
            {t("products.hero.eyebrow", "Built by WEFIK")}
          </span>
          <h1
            className="font-big text-text-primary mt-8 max-w-5xl leading-[0.95] font-black tracking-tight uppercase"
            style={{ fontSize: "clamp(2.8rem, 7.5vw, 7rem)" }}
          >
            {t("products.hero.title", "Products by WEFIK")}
          </h1>
          <p className="text-text-muted mt-8 max-w-2xl text-lg leading-relaxed md:text-xl">
            {t(
              "products.hero.text",
              "WEFIK is a digital agency and a product company. Alongside client work, we build and own an ecosystem of software: AI tools, business platforms and WordPress plugins used by real businesses."
            )}
          </p>
          {/* Logo strip */}
          <ul className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-5">
            {shown.map((p) => (
              <li key={p.slug} className="flex items-center gap-3">
                <ProductLogo
                  product={p}
                  size={36}
                  label={t("products.logo.label", "{name} logo", {
                    name: p.name,
                  })}
                />
                <span className="font-big text-text-primary text-xl font-black tracking-wide">
                  {p.name}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-5 py-16 md:px-10 md:py-20 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <ul className="prod-grid" style={{ marginTop: 0 }}>
            {shown.map((p) => (
              <li key={p.slug}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
          <div className="mt-12 flex justify-center">
            <More href="#all-products" accent>
              {t("products.grid.seeAll", "See all {n} products", {
                n: all.length,
              })}
            </More>
          </div>
        </div>
      </section>

      <section
        id="all-products"
        className="scroll-mt-28 px-5 py-16 md:px-10 md:py-20 lg:px-16"
      >
        <div className="mx-auto max-w-7xl">
          <span className="font-accent text-text-muted text-[9px] font-bold tracking-[0.38em] uppercase">
            {t("products.catalog.eyebrow", "The full catalog")}
          </span>
          <h2
            className="font-big text-text-primary mt-4 leading-none font-black tracking-tight uppercase"
            style={{ fontSize: "clamp(2rem, 4.5vw, 3.75rem)" }}
          >
            {t("products.catalog.title", "All WEFIK products")}
          </h2>
          <p className="text-text-muted mt-5 max-w-2xl text-lg leading-relaxed">
            {t(
              "products.catalog.text",
              "Everything we build and own, from tools you can use today to what we are working on next. Downloads, licences and checkout are on"
            )}{" "}
            <a
              href={ALL_PRODUCTS_URL}
              className="text-accent font-semibold underline underline-offset-4"
            >
              WEFIK World
            </a>
            {t("products.catalog.end", ".")}
          </p>
          <div className="mt-12">
            <Group
              title={t("products.catalog.live", "Available now")}
              count={live.length}
              items={live}
            />
            <Group
              title={t(
                "products.catalog.upcoming",
                "In progress and coming soon"
              )}
              count={upcoming.length}
              note={t(
                "products.catalog.upcomingNote",
                "Not available yet. Ask us to hear when they launch."
              )}
              items={upcoming}
            />
          </div>
        </div>
      </section>

      <section className="px-5 pb-8 md:px-10 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <WefikWorldBanner />
        </div>
      </section>

      <section className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <span className="font-accent text-text-muted text-[9px] font-bold tracking-[0.38em] uppercase">
            {t("products.why.eyebrow", "Why we build products")}
          </span>
          <h2
            className="font-big text-text-primary mt-4 mb-10 leading-none font-black tracking-tight uppercase"
            style={{ fontSize: "clamp(2rem, 4.5vw, 3.75rem)" }}
          >
            {t("products.why.title", "An agency that ships its own software")}
          </h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {WHY.map(([Icon, title, text]) => (
              <li
                key={title.key}
                className="border-border flex flex-col gap-4 rounded-3xl border p-7"
              >
                <span className="bg-accent text-bg-primary flex h-11 w-11 items-center justify-center rounded-full">
                  <Icon size={18} />
                </span>
                <h3 className="font-big text-text-primary text-2xl leading-tight font-black tracking-wide">
                  {t(title.key, title.en)}
                </h3>
                <p className="text-text-muted text-sm leading-relaxed">
                  {t(text.key, text.en)}
                </p>
              </li>
            ))}
          </ul>
          <p className="text-text-muted mt-10 max-w-2xl leading-relaxed">
            {t(
              "products.why.client",
              "The same team builds software for clients. If you need a product of your own,"
            )}{" "}
            <TransitionLink
              href="/expertise/web-app-development"
              className="text-accent font-semibold underline underline-offset-4"
            >
              {t(
                "products.why.clientLink",
                "see our web app & SaaS development service"
              )}
            </TransitionLink>
            .
          </p>
        </div>
      </section>

      <ContactCTA />
    </main>
  );
}
