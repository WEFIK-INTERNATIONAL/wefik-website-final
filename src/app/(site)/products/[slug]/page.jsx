import { notFound } from "next/navigation";
import { alternatesFor } from "@/i18n/metadata";
import { ArrowRight, ArrowUpRight, Check, Download } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import { SectionHead } from "@/components/studio/ui";
import Faq from "@/components/studio/Faq";
import ProductLogo from "@/components/products/ProductLogo";
import ProductPreview from "@/components/products/ProductPreview";
import { PRODUCTS, getProduct, productHost } from "@/lib/products";
import { SEO, canonical } from "@/lib/seo";
import { getLocalizedProduct, localizedProducts } from "@/i18n/content";
import { getT } from "@/i18n/server";

export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

// Link-preview image: the product's real screenshot when it has one,
// otherwise the site-wide WEFIK card.
function shareImage(p) {
  const shot = p.screenshots?.[0];
  if (shot)
    return {
      url: canonical(shot.src),
      width: shot.width,
      height: shot.height,
      alt: shot.alt,
    };
  return {
    url: SEO.ogImage.url,
    width: 1200,
    height: 630,
    alt: `${p.name} by WEFIK`,
  };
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
    alternates: alternatesFor(`/products/${slug}`),
    openGraph: {
      type: "website",
      url,
      title: `${p.metaTitle} | ${SEO.siteName}`,
      description: p.metaDescription,
      images: [shareImage(p)],
    },
    twitter: {
      card: "summary_large_image",
      site: SEO.social.twitterHandle,
      creator: SEO.social.twitterHandle,
      title: `${p.metaTitle} | ${SEO.siteName}`,
      description: p.metaDescription,
      images: [shareImage(p).url],
    },
  };
}

function PrimaryAction({ product }) {
  const t = getT();
  const Icon = product.cta.download ? Download : ArrowUpRight;
  return (
    <a
      href={product.cta.url}
      target="_blank"
      rel="noopener noreferrer"
      className="ct-btn is-dark"
    >
      {product.cta.label}
      <i aria-hidden="true">
        <Icon size={16} />
      </i>
      <span className="sr-only">
        {" "}
        {t("products.detail.opensNewTab", "(opens {host} in a new tab)", {
          host: productHost(product),
        })}
      </span>
    </a>
  );
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  // `en` feeds the structured data (kept in English); `p` is what the
  // visitor reads, in the page's language.
  const en = getProduct(slug);
  if (!en) notFound();
  const p = getLocalizedProduct(slug);
  const t = getT();
  const logoLabel = (name) => t("products.logo.label", "{name} logo", { name });

  const url = canonical(`/products/${slug}`);
  const others = localizedProducts()
    .filter((o) => o.slug !== slug)
    .slice(0, 4);

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "@id": `${url}/#software`,
      name: en.name,
      description: en.metaDescription,
      applicationCategory: en.schemaCategory,
      operatingSystem: en.platforms.join(", "),
      url,
      // Products without a site of their own link to our contact page.
      ...(en.cta.url.includes("/contact") ? {} : { sameAs: [en.cta.url] }),
      ...(en.cta.download ? { downloadUrl: en.cta.url } : {}),
      ...(en.logo ? { image: canonical(en.logo) } : {}),
      ...(en.screenshots?.length
        ? { screenshot: en.screenshots.map((s) => canonical(s.src)) }
        : {}),
      ...(en.free
        ? {
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "INR",
              url: en.cta.url,
            },
            isAccessibleForFree: true,
          }
        : {}),
      featureList: en.features.map(([f]) => f),
      keywords: en.keywords.join(", "),
      creator: { "@id": `${SEO.domain}/#organization` },
      publisher: { "@id": `${SEO.domain}/#organization` },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      // The questions as the visitor reads them on this page, in its language.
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
        { "@type": "ListItem", position: 3, name: en.name, item: url },
      ],
    },
  ];

  const facts = [
    [t("products.detail.factCategory", "Category"), p.category],
    [t("products.detail.factPlatform", "Platform"), p.platforms.join(" · ")],
    [t("products.detail.factSite", "Official site"), productHost(p)],
    [t("products.detail.factBuiltBy", "Built by"), "WEFIK"],
  ];

  const tint = { "--pa": p.color[0], "--pb": p.color[1] };

  return (
    <main id="main" style={tint}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <header className="wrap page-hero pd-hero">
        <div className="pd-text">
          <nav
            aria-label={t("products.detail.crumbLabel", "Breadcrumb")}
            className="pd-crumb"
          >
            <TransitionLink href="/products">
              {t("products.detail.crumb", "Products")}
            </TransitionLink>
            <span aria-hidden="true">/</span>
            <span>{p.name}</span>
          </nav>
          <div className="pd-id">
            <ProductLogo product={p} size={64} label={logoLabel(p.name)} />
            <span className="cr-facts-pill">{p.category}</span>
          </div>
          <h1>{p.name}</h1>
          <p className="pd-headline">{p.headline}</p>
          <p className="lead">{p.metaDescription}</p>
          <div className="cr-actions">
            <PrimaryAction product={p} />
            <a className="more" href="#features">
              {t("products.detail.seeFeatures", "See features")}
            </a>
          </div>
        </div>
        <ProductPreview product={p} />
      </header>

      <section
        className="wrap"
        aria-label={t("products.detail.factsLabel", "Facts")}
      >
        <dl className="pd-facts">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section
        className="wrap sec"
        aria-label={t("products.detail.storyEyebrow", "The story")}
      >
        <SectionHead
          eyebrow={t("products.detail.storyEyebrow", "The story")}
          title={t("products.detail.storyTitle", "Why we built {name}", {
            name: p.name,
          })}
          text={p.purpose}
        />
        <div className="pd-story">
          {p.story.map((para) => (
            <p key={para.slice(0, 24)}>{para}</p>
          ))}
        </div>
      </section>

      <section id="features" className="wrap sec scroll-mt-28">
        <SectionHead
          eyebrow={t("products.detail.featuresEyebrow", "Features")}
          title={t("products.detail.featuresTitle", "What {name} does", {
            name: p.name,
          })}
          text={p.tagline}
        />
        <ul className="cr-culture pd-features">
          {p.features.map(([title, text]) => (
            <li key={title} className="ct-card pd-card rv">
              <span className="ct-glow" aria-hidden="true" />
              <span className="ct-ico" aria-hidden="true">
                <Check size={22} />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section
        className="wrap sec"
        aria-label={t(
          "products.detail.capsLabel",
          "Capabilities and platforms"
        )}
      >
        <div className="pd-two">
          <div>
            <p className="eyebrow">
              {t("products.detail.capsEyebrow", "Capabilities")}
            </p>
            <h2>{t("products.detail.capsTitle", "Built to handle")}</h2>
            <ul className="jb-list">
              {p.capabilities.map((c) => (
                <li key={c}>
                  <Check size={20} aria-hidden="true" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow">
              {t("products.detail.platformEyebrow", "Platform")}
            </p>
            <h2>{t("products.detail.platformTitle", "Where it runs")}</h2>
            <ul className="cr-facts">
              {p.platforms.map((pl) => (
                <li key={pl}>{pl}</li>
              ))}
            </ul>
            <p className="pd-note">
              {t(
                "products.detail.madeBy",
                "{name} is designed, developed and maintained in-house by WEFIK in Kolkata, India.",
                { name: p.name }
              )}
            </p>
          </div>
        </div>
      </section>

      <section
        className="wrap sec"
        aria-label={t("products.detail.useCasesEyebrow", "Use cases")}
      >
        <SectionHead
          eyebrow={t("products.detail.useCasesEyebrow", "Use cases")}
          title={t("products.detail.useCasesTitle", "Who it's for.")}
          text={t(
            "products.detail.useCasesText",
            "The teams and people who get the most out of it."
          )}
        />
        <ol className="au-steps">
          {p.useCases.map(([who, text], i) => (
            <li key={who} className="rv">
              <b aria-hidden="true">0{i + 1}</b>
              <h3>{who}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        className="wrap sec"
        aria-label={t("products.detail.try", "Try {name}", { name: p.name })}
      >
        <div className="pd-cta">
          <span className="ct-glow" aria-hidden="true" />
          <ProductLogo
            product={p}
            size={64}
            className="ring-2 ring-white/40"
            label={logoLabel(p.name)}
          />
          <h2>{t("products.detail.try", "Try {name}", { name: p.name })}</h2>
          <p>{p.tagline}</p>
          <a
            href={p.cta.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ct-btn"
          >
            {p.cta.label}
            <i aria-hidden="true">
              {p.cta.download ? (
                <Download size={16} />
              ) : (
                <ArrowRight size={16} />
              )}
            </i>
          </a>
        </div>
      </section>

      <Faq
        title={t("products.detail.faqTitle", "{name} questions.", {
          name: p.name,
        })}
        items={p.faqs}
      />

      <section
        className="wrap bl-sec"
        aria-label={t("products.detail.moreLabel", "More products")}
      >
        <p className="eyebrow">
          {t("products.detail.moreEyebrow", "More from WEFIK")}
        </p>
        <h2 className="pd-more-h">
          {t("products.detail.moreTitle", "Explore our other products")}
        </h2>
        <ul className="pd-others">
          {others.map((o) => (
            <li key={o.slug}>
              <TransitionLink href={`/products/${o.slug}`} className="bl-card">
                <ProductLogo product={o} size={44} label={logoLabel(o.name)} />
                <span className="pd-o-name">{o.name}</span>
                <span className="pd-o-tag">{o.tagline}</span>
              </TransitionLink>
            </li>
          ))}
        </ul>
        <TransitionLink href="/products" className="more">
          {t("products.detail.viewAll", "View all products")}
        </TransitionLink>
      </section>
    </main>
  );
}
