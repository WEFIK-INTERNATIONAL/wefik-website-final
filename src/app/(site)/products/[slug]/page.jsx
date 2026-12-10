import { notFound } from "next/navigation";
import { ArrowUpRight, Check, Download } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import ContactCTA from "@/components/ui/ContactCTA";
import ProductLogo from "@/components/products/ProductLogo";
import ProductPreview from "@/components/products/ProductPreview";
import { PRODUCTS, getProduct, productHost } from "@/lib/products";
import { SEO, canonical } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  const url = canonical(`/products/${slug}`);
  return {
    title: { absolute: `${p.metaTitle} | ${SEO.siteName}` },
    description: p.metaDescription,
    keywords: p.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title: `${p.metaTitle} | ${SEO.siteName}`,
      description: p.metaDescription,
      images: [
        {
          url: SEO.ogImage.url,
          width: 1200,
          height: 630,
          alt: `${p.name} by WEFIK`,
        },
      ],
    },
  };
}

const LABEL =
  "font-accent text-text-muted text-[9px] font-bold tracking-[0.38em] uppercase";
const H2 =
  "font-big text-text-primary mt-4 mb-10 leading-none font-black tracking-tight uppercase";
const H2_SIZE = { fontSize: "clamp(2rem, 4.5vw, 3.75rem)" };

function PrimaryAction({ product, className = "" }) {
  const Icon = product.cta.download ? Download : ArrowUpRight;
  return (
    <a
      href={product.cta.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`bg-accent text-bg-primary inline-flex h-14 items-center gap-3 rounded-full px-8 text-[15px] font-bold whitespace-nowrap transition-all duration-300 hover:-translate-y-0.5 ${className}`}
    >
      {product.cta.label}
      <Icon size={18} />
      <span className="sr-only">
        {" "}
        (opens {productHost(product)} in a new tab)
      </span>
    </a>
  );
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();

  const url = canonical(`/products/${slug}`);
  const others = PRODUCTS.filter((o) => o.slug !== slug).slice(0, 4);

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "@id": `${url}/#software`,
      name: p.name,
      description: p.metaDescription,
      applicationCategory: p.schemaCategory,
      operatingSystem: p.platforms.join(", "),
      url,
      sameAs: [p.cta.url],
      ...(p.cta.download ? { downloadUrl: p.cta.url } : {}),
      featureList: p.features.map(([t]) => t),
      keywords: p.keywords.join(", "),
      creator: { "@id": `${SEO.domain}/#organization` },
      publisher: { "@id": `${SEO.domain}/#organization` },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: p.faqs.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SEO.domain },
        {
          "@type": "ListItem",
          position: 2,
          name: "Products",
          item: canonical("/products"),
        },
        { "@type": "ListItem", position: 3, name: p.name, item: url },
      ],
    },
  ];

  const facts = [
    ["Category", p.category],
    ["Platform", p.platforms.join(" · ")],
    ["Official site", productHost(p)],
    ["Built by", "WEFIK"],
  ];

  return (
    <main id="main" className="bg-bg-primary text-text-primary overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      {/* Hero */}
      <section className="relative px-5 pt-32 pb-12 md:px-10 md:pt-40 lg:px-16 lg:pt-44">
        <span
          aria-hidden
          className="pointer-events-none absolute top-10 right-0 h-[28rem] w-[28rem] rounded-full opacity-20 blur-3xl"
          style={{ background: p.color[1] }}
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
          <div className="min-w-0">
            <nav
              aria-label="Breadcrumb"
              className="text-text-subtle mb-8 text-xs"
            >
              <TransitionLink href="/products" className="hover:text-accent">
                Products
              </TransitionLink>
              <span className="mx-2">/</span>
              <span className="text-text-primary">{p.name}</span>
            </nav>
            <div className="flex items-center gap-4">
              <ProductLogo product={p} size={64} />
              <span className="border-accent/40 bg-accent/10 text-text-primary rounded-full border px-4 py-1.5 text-xs font-bold tracking-[0.12em] uppercase">
                {p.category}
              </span>
            </div>
            <h1
              className="font-big text-text-primary mt-8 leading-[0.92] font-black tracking-tight uppercase"
              style={{ fontSize: "clamp(3rem, 7vw, 6.5rem)" }}
            >
              {p.name}
            </h1>
            <p className="text-text-primary mt-5 text-xl leading-snug font-semibold md:text-2xl">
              {p.headline}
            </p>
            <p className="text-text-muted mt-4 max-w-xl text-lg leading-relaxed">
              {p.metaDescription}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
              <PrimaryAction product={p} />
              <a
                href="#features"
                className="text-text-primary hover:text-accent text-sm font-semibold underline decoration-current/40 underline-offset-4"
              >
                See features
              </a>
            </div>
          </div>
          <ProductPreview product={p} />
        </div>
      </section>

      {/* Facts */}
      <section className="px-5 py-8 md:px-10 lg:px-16">
        <dl className="border-border mx-auto grid max-w-7xl grid-cols-2 gap-6 rounded-3xl border p-6 md:grid-cols-4 md:p-8">
          {facts.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1.5">
              <dt className="font-accent text-text-subtle text-[10px] tracking-[0.2em] uppercase">
                {k}
              </dt>
              <dd className="text-text-primary m-0 font-semibold break-words">
                {v}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Story & purpose */}
      <section className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <div>
            <span className={LABEL}>The story</span>
            <h2 className={H2} style={H2_SIZE}>
              Why we built {p.name}
            </h2>
            {p.story.map((para) => (
              <p
                key={para.slice(0, 24)}
                className="text-text-muted mb-5 text-lg leading-relaxed"
              >
                {para}
              </p>
            ))}
          </div>
          <aside className="border-accent/40 bg-accent/10 h-fit rounded-3xl border p-8">
            <span className={LABEL}>Purpose</span>
            <p className="text-text-primary mt-4 text-xl leading-snug font-semibold">
              {p.purpose}
            </p>
          </aside>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="scroll-mt-28 px-5 py-16 md:px-10 md:py-24 lg:px-16"
      >
        <div className="mx-auto max-w-7xl">
          <span className={LABEL}>Features</span>
          <h2 className={H2} style={H2_SIZE}>
            What {p.name} does
          </h2>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {p.features.map(([title, text]) => (
              <li
                key={title}
                className="border-border bg-bg-card flex flex-col gap-3 rounded-3xl border p-7"
              >
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-full text-white"
                  style={{
                    background: `linear-gradient(135deg, ${p.color[0]}, ${p.color[1]})`,
                  }}
                >
                  <Check size={16} />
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
        </div>
      </section>

      {/* Capabilities + platforms */}
      <section className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2">
          <div>
            <span className={LABEL}>Capabilities</span>
            <h2 className={H2} style={H2_SIZE}>
              Built to handle
            </h2>
            <ul className="flex flex-col gap-3">
              {p.capabilities.map((c) => (
                <li
                  key={c}
                  className="border-border text-text-primary flex items-center gap-3 border-b pb-3 text-lg"
                >
                  <Check size={18} className="text-accent shrink-0" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <span className={LABEL}>Platform</span>
            <h2 className={H2} style={H2_SIZE}>
              Where it runs
            </h2>
            <ul className="flex flex-wrap gap-3">
              {p.platforms.map((pl) => (
                <li
                  key={pl}
                  className="border-border bg-bg-card text-text-primary rounded-full border px-5 py-2.5 font-semibold"
                >
                  {pl}
                </li>
              ))}
            </ul>
            <p className="text-text-muted mt-6 leading-relaxed">
              {p.name} is designed, developed and maintained in-house by WEFIK
              in Kolkata, India.
            </p>
          </div>
        </div>
      </section>

      {/* Use cases */}
      <section className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <span className={LABEL}>Use cases</span>
          <h2 className={H2} style={H2_SIZE}>
            Who it&apos;s for
          </h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {p.useCases.map(([who, text], i) => (
              <li
                key={who}
                className="border-border flex flex-col gap-3 rounded-3xl border p-7"
              >
                <span className="font-big text-accent text-5xl leading-none font-black">
                  0{i + 1}
                </span>
                <h3 className="font-big text-text-primary text-2xl leading-tight font-black tracking-wide">
                  {who}
                </h3>
                <p className="text-text-muted text-sm leading-relaxed">
                  {text}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA band */}
      <section className="px-5 py-12 md:px-10 lg:px-16">
        <div
          className="mx-auto flex max-w-7xl flex-col items-start gap-6 overflow-hidden rounded-[2rem] p-8 text-white md:flex-row md:items-center md:justify-between md:p-12"
          style={{
            background: `linear-gradient(135deg, ${p.color[0]}, ${p.color[1]})`,
          }}
        >
          <div className="flex items-center gap-5">
            <ProductLogo
              product={p}
              size={64}
              className="ring-2 ring-white/40"
            />
            <div>
              <p className="font-big text-3xl leading-none font-black uppercase md:text-4xl">
                Try {p.name}
              </p>
              <p className="mt-2 text-white/85">{p.tagline}</p>
            </div>
          </div>
          <a
            href={p.cta.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-14 items-center gap-3 rounded-full bg-white px-8 text-[15px] font-bold whitespace-nowrap text-black transition-transform hover:-translate-y-0.5"
          >
            {p.cta.label}
            {p.cta.download ? (
              <Download size={18} />
            ) : (
              <ArrowUpRight size={18} />
            )}
          </a>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
        <div className="mx-auto max-w-4xl">
          <span className={LABEL}>FAQ</span>
          <h2 className={H2} style={H2_SIZE}>
            {p.name} questions
          </h2>
          <div className="border-border divide-border divide-y rounded-3xl border">
            {p.faqs.map(([q, a]) => (
              <details key={q} className="group p-6">
                <summary className="text-text-primary flex cursor-pointer list-none items-center justify-between gap-4">
                  <h3 className="text-xl leading-snug tracking-wide">{q}</h3>
                  <span
                    aria-hidden
                    className="text-accent text-2xl transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="text-text-muted mt-3 leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* More products */}
      <section className="px-5 pb-20 md:px-10 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <span className={LABEL}>More from WEFIK</span>
          <h2 className={H2} style={H2_SIZE}>
            Explore our other products
          </h2>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((o) => (
              <li key={o.slug}>
                <TransitionLink
                  href={`/products/${o.slug}`}
                  className="group border-border bg-bg-card hover:border-accent/50 flex h-full flex-col gap-4 rounded-3xl border p-6 transition-colors"
                >
                  <ProductLogo product={o} size={44} />
                  <span className="font-big text-text-primary text-xl font-black tracking-wide">
                    {o.name}
                  </span>
                  <span className="text-text-muted text-sm leading-relaxed">
                    {o.tagline}
                  </span>
                </TransitionLink>
              </li>
            ))}
          </ul>
          <TransitionLink
            href="/products"
            className="text-accent mt-8 inline-flex items-center gap-2 text-sm font-bold tracking-[0.15em] uppercase"
          >
            View all products →
          </TransitionLink>
        </div>
      </section>

      <ContactCTA />
    </main>
  );
}
