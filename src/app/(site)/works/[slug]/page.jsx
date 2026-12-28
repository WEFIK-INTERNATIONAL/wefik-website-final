import React from "react";
import Image from "next/image";
import TransitionLink from "@/components/ui/TransitionLink";
import { notFound } from "next/navigation";
import { getWorkBySlug, getAllWorks } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import { ArrowLeft, ArrowRight, ExternalLink, Calendar } from "lucide-react";
import { SEO, canonical } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = await getWorkBySlug(slug);
  if (!project) return {};

  const ogImage = project.coverImage?.asset
    ? urlFor(project.coverImage).width(1200).height(630).url()
    : project.cover?.src && !project.cover.src.endsWith(".svg")
      ? project.cover.src.startsWith("http")
        ? project.cover.src
        : `${SEO.domain}${project.cover.src}`
      : `${SEO.domain}/opengraph-image.jpg`;
  const url = canonical(`/works/${slug}`);

  return {
    title: `${project.title} — Case Study`,
    description: project.description
      ? project.description.length > 156
        ? `${project.description.slice(0, 155).trimEnd()}…`
        : project.description
      : `Explore the ${project.title} project by Wefik — a Kolkata-based digital agency.`,
    keywords: [
      ...(project.tags ?? []),
      "wefik portfolio",
      "web design case study India",
      "digital agency work Kolkata",
    ],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: `${project.title} | ${SEO.siteName}`,
      description: project.description ?? `A ${SEO.siteName} project.`,
      images: [{ url: ogImage, width: 1200, height: 630, alt: project.title }],
    },
    twitter: {
      title: `${project.title} | ${SEO.siteName}`,
      description: project.description ?? "",
      images: [ogImage],
    },
  };
}

export async function generateStaticParams() {
  const projects = await getAllWorks();
  return projects.map((p) => ({ slug: p.slug.current }));
}

export default async function WorkDetailPage({ params }) {
  const { slug } = await params;
  const project = await getWorkBySlug(slug);

  if (!project) notFound();

  const url = canonical(`/works/${slug}`);
  const ogImage = project.coverImage?.asset
    ? urlFor(project.coverImage).width(1200).height(630).url()
    : project.cover?.src && !project.cover.src.endsWith(".svg")
      ? project.cover.src.startsWith("http")
        ? project.cover.src
        : `${SEO.domain}${project.cover.src}`
      : `${SEO.domain}/opengraph-image.jpg`;

  const creativeWorkSchema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${url}/#work`,
    url,
    name: project.title,
    description: project.description ?? "",
    image: ogImage,
    creator: { "@id": `${SEO.domain}/#organization` },
    dateCreated: project.completedAt ?? "",
    keywords: project.tags?.join(", ") ?? "",
    inLanguage: SEO.language,
    ...(project.projectUrl ? { sameAs: project.projectUrl } : {}),
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SEO.domain },
        {
          "@type": "ListItem",
          position: 2,
          name: "Works",
          item: canonical("/works"),
        },
        { "@type": "ListItem", position: 3, name: project.title, item: url },
      ],
    },
  };

  const year = project.completedAt
    ? new Date(project.completedAt).getFullYear()
    : null;

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(creativeWorkSchema),
        }}
      />
      <article>
        <header className="wrap bp-head">
          <TransitionLink href="/works" className="more">
            <ArrowLeft size={16} aria-hidden="true" /> Back to Works
          </TransitionLink>
          {project.tags?.length > 0 && (
            <ul className="bp-cats">
              {project.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          )}
          <h1>{project.title}</h1>
          {project.description && <p className="lead">{project.description}</p>}
          <div className="bp-meta">
            {year && (
              <span className="bp-by">
                <Calendar size={16} aria-hidden="true" /> {year}
              </span>
            )}
            {project.projectUrl && (
              <a
                href={project.projectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ct-btn is-dark"
              >
                Live preview
                <i aria-hidden="true">
                  <ExternalLink size={16} />
                </i>
              </a>
            )}
          </div>
        </header>

        {project.coverImage?.asset && (
          <div className="wrap">
            <div className="bp-cover wk-cover">
              <Image
                src={urlFor(project.coverImage).width(2400).height(1600).url()}
                alt={project.coverImage.alt || project.title}
                fill
                priority
                sizes="(max-width: 1280px) 100vw, 1232px"
              />
            </div>
          </div>
        )}

        {!project.coverImage?.asset && project.cover?.src && (
          <div className="wrap">
            <div className="bp-cover wk-cover">
              <Image
                src={project.cover.src}
                alt={project.cover.alt || project.title}
                fill
                priority
                unoptimized={project.cover.src.endsWith(".svg")}
                sizes="(max-width: 1280px) 100vw, 1232px"
              />
            </div>
          </div>
        )}

        {project.gallery?.length > 0 && (
          <section className="wrap wk-shots" aria-label="Project images">
            {project.gallery.map((image) => (
              <div key={image.src} className="bp-cover wk-shot">
                <Image
                  src={image.src}
                  alt={image.alt || project.title}
                  fill
                  sizes="(max-width: 1280px) 100vw, 1232px"
                />
              </div>
            ))}
          </section>
        )}

        {project.images && project.images.length > 0 && (
          <section className="wrap wk-shots" aria-label="Project images">
            {project.images.map((image, index) => (
              <div key={image._key || index} className="bp-cover wk-shot">
                <Image
                  src={urlFor(image).width(2000).height(1200).url()}
                  alt={`${project.title} — project image ${index + 1}`}
                  fill
                  sizes="(max-width: 1280px) 100vw, 1232px"
                />
              </div>
            ))}
          </section>
        )}

        <aside className="wrap bp-next" aria-label="More work">
          <div className="cr-empty">
            <span className="ct-glow" aria-hidden="true" />
            <h2>Like what you see?</h2>
            <p>See more of our projects, or tell us about yours.</p>
            <div className="nf-actions">
              <TransitionLink href="/works" className="ct-btn">
                View all work
                <i aria-hidden="true">
                  <ArrowRight size={16} />
                </i>
              </TransitionLink>
              <TransitionLink
                href="/contact"
                className="more"
                style={{ color: "#fff" }}
              >
                Start a project
              </TransitionLink>
            </div>
          </div>
        </aside>
      </article>
    </main>
  );
}
