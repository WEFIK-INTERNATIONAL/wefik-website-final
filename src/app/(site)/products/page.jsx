import { ArrowUpRight, Layers, Rocket, Wrench } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import ContactCTA from "@/components/ui/ContactCTA";
import ProductLogo from "@/components/products/ProductLogo";
import { PRODUCTS, productHost } from "@/lib/products";
import { SEO, canonical } from "@/lib/seo";

const URL = canonical("/products");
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
  alternates: { canonical: URL },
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
    "Built and owned by WEFIK",
    "Every product is designed, developed and run by our own team.",
  ],
  [
    Wrench,
    "Solving real problems",
    "Each one started from a real, everyday problem we wanted to fix.",
  ],
  [
    Layers,
    "One growing ecosystem",
    "Productivity, AI, business and WordPress tools that keep growing.",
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

export default function ProductsPage() {
  return (
    <main id="main" className="bg-bg-primary text-text-primary overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <section className="px-5 pt-32 pb-16 md:px-10 md:pt-40 lg:px-16 lg:pt-48">
        <div className="mx-auto max-w-7xl">
          <span className="bg-accent-bright font-accent inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[10px] font-bold tracking-[0.3em] text-black uppercase">
            {PRODUCTS.length} products · Built by WEFIK
          </span>
          <h1
            className="font-big text-text-primary mt-8 max-w-5xl leading-[0.95] font-black tracking-tight uppercase"
            style={{ fontSize: "clamp(2.8rem, 7.5vw, 7rem)" }}
          >
            Products by WEFIK
          </h1>
          <p className="text-text-muted mt-8 max-w-2xl text-lg leading-relaxed md:text-xl">
            WEFIK is a digital agency and a product company. Alongside client
            work, we build and own an ecosystem of software: AI tools, business
            platforms and WordPress plugins used by real businesses.
          </p>
          {/* Logo strip */}
          <ul className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-5">
            {PRODUCTS.map((p) => (
              <li key={p.slug} className="flex items-center gap-3">
                <ProductLogo product={p} size={36} />
                <span className="font-big text-text-primary text-xl font-black tracking-wide">
                  {p.name}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-5 py-16 md:px-10 md:py-20 lg:px-16">
        <ul className="mx-auto grid max-w-7xl grid-cols-1 gap-5 md:grid-cols-2">
          {PRODUCTS.map((p) => (
            <li
              key={p.slug}
              className="group border-border bg-bg-card hover:border-accent/50 relative flex flex-col gap-6 overflow-hidden rounded-3xl border p-7 transition-colors duration-500 md:p-9"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full opacity-25 blur-3xl"
                style={{ background: p.color[1] }}
              />
              <div className="relative flex items-center gap-4">
                <ProductLogo product={p} size={60} />
                <div>
                  <h2 className="font-big text-text-primary text-3xl leading-none font-black tracking-wide md:text-4xl">
                    {p.name}
                  </h2>
                  <p className="text-accent mt-2 text-[11px] font-bold tracking-[0.15em] uppercase">
                    {p.category}
                  </p>
                </div>
              </div>
              <p className="text-text-muted relative leading-relaxed">
                {p.metaDescription}
              </p>
              <ul className="relative flex flex-wrap gap-2">
                {p.platforms.map((pl) => (
                  <li
                    key={pl}
                    className="border-border text-text-primary rounded-full border px-3 py-1 text-xs font-semibold"
                  >
                    {pl}
                  </li>
                ))}
              </ul>
              <div className="relative mt-auto flex flex-wrap items-center gap-x-6 gap-y-3">
                <TransitionLink
                  href={`/products/${p.slug}`}
                  className="bg-accent text-bg-primary inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-bold transition-transform hover:-translate-y-0.5"
                >
                  Explore {p.name}
                </TransitionLink>
                <a
                  href={p.cta.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-text-primary hover:text-accent inline-flex items-center gap-1.5 text-sm font-semibold transition-colors"
                >
                  {productHost(p)}
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <span className="font-accent text-text-muted text-[9px] font-bold tracking-[0.38em] uppercase">
            Why we build products
          </span>
          <h2
            className="font-big text-text-primary mt-4 mb-10 leading-none font-black tracking-tight uppercase"
            style={{ fontSize: "clamp(2rem, 4.5vw, 3.75rem)" }}
          >
            An agency that ships its own software
          </h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {WHY.map(([Icon, title, text]) => (
              <li
                key={title}
                className="border-border flex flex-col gap-4 rounded-3xl border p-7"
              >
                <span className="bg-accent text-bg-primary flex h-11 w-11 items-center justify-center rounded-full">
                  <Icon size={18} />
                </span>
                <h3 className="font-big text-text-primary text-2xl leading-tight font-black tracking-wide">
                  {title}
                </h3>
                <p className="text-text-muted text-sm leading-relaxed">
                  {text}
                </p>
              </li>
            ))}
          </ul>
          <p className="text-text-muted mt-10 max-w-2xl leading-relaxed">
            The same team builds software for clients. If you need a product of
            your own,{" "}
            <TransitionLink
              href="/expertise/web-app-development"
              className="text-accent font-semibold underline underline-offset-4"
            >
              see our web app &amp; SaaS development service
            </TransitionLink>
            .
          </p>
        </div>
      </section>

      <ContactCTA />
    </main>
  );
}
