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
      // Products without a site of their own link to our contact page.
      ...(p.cta.url.includes("/contact") ? {} : { sameAs: [p.cta.url] }),
      ...(p.cta.download ? { downloadUrl: p.cta.url } : {}),
      ...(p.logo ? { image: canonical(p.logo) } : {}),
      ...(p.screenshots?.length
        ? { screenshot: p.screenshots.map((s) => canonical(s.src)) }
        : {}),
      ...(p.free
        ? {
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "INR",
              url: p.cta.url,
            },
            isAccessibleForFree: true,
          }
        : {}),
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

  const tint = { "--pa": p.color[0], "--pb": p.color[1] };

  return (
    <main id="main" style={tint}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <header className="wrap page-hero pd-hero">
        <div className="pd-text">
          <nav aria-label="Breadcrumb" className="pd-crumb">
            <TransitionLink href="/products">Products</TransitionLink>
            <span aria-hidden="true">/</span>
            <span>{p.name}</span>
          </nav>
          <div className="pd-id">
            <ProductLogo product={p} size={64} />
            <span className="cr-facts-pill">{p.category}</span>
          </div>
          <h1>{p.name}</h1>
          <p className="pd-headline">{p.headline}</p>
          <p className="lead">{p.metaDescription}</p>
          <div className="cr-actions">
            <PrimaryAction product={p} />
            <a className="more" href="#features">
              See features
            </a>
          </div>
        </div>
        <ProductPreview product={p} />
      </header>

      <section className="wrap" aria-label="Facts">
        <dl className="pd-facts">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="wrap sec" aria-label="The story">
        <SectionHead
          eyebrow="The story"
          title={`Why we built ${p.name}`}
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
          eyebrow="Features"
          title={`What ${p.name} does`}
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

      <section className="wrap sec" aria-label="Capabilities and platforms">
        <div className="pd-two">
          <div>
            <p className="eyebrow">Capabilities</p>
            <h2>Built to handle</h2>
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
            <p className="eyebrow">Platform</p>
            <h2>Where it runs</h2>
            <ul className="cr-facts">
              {p.platforms.map((pl) => (
                <li key={pl}>{pl}</li>
              ))}
            </ul>
            <p className="pd-note">
              {p.name} is designed, developed and maintained in-house by WEFIK
              in Kolkata, India.
            </p>
          </div>
        </div>
      </section>

      <section className="wrap sec" aria-label="Use cases">
        <SectionHead
          eyebrow="Use cases"
          title="Who it's for."
          text="The teams and people who get the most out of it."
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

      <section className="wrap sec" aria-label={`Try ${p.name}`}>
        <div className="pd-cta">
          <span className="ct-glow" aria-hidden="true" />
          <ProductLogo product={p} size={64} className="ring-2 ring-white/40" />
          <h2>Try {p.name}</h2>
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

      <Faq title={`${p.name} questions.`} items={p.faqs} />

      <section className="wrap bl-sec" aria-label="More products">
        <p className="eyebrow">More from WEFIK</p>
        <h2 className="pd-more-h">Explore our other products</h2>
        <ul className="pd-others">
          {others.map((o) => (
            <li key={o.slug}>
              <TransitionLink href={`/products/${o.slug}`} className="bl-card">
                <ProductLogo product={o} size={44} />
                <span className="pd-o-name">{o.name}</span>
                <span className="pd-o-tag">{o.tagline}</span>
              </TransitionLink>
            </li>
          ))}
        </ul>
        <TransitionLink href="/products" className="more">
          View all products
        </TransitionLink>
      </section>
    </main>
  );
}
