import React from "react";
import { notFound } from "next/navigation";
import { getBlogBySlug, getAllBlogs } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import BlogPost from "@/components/blog/BlogPost";
import { SEO, canonical } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);
  if (!post) return {};

  const ogImage = post.coverImage?.asset
    ? urlFor(post.coverImage).width(1200).height(630).url()
    : `${SEO.domain}/opengraph-image.jpg`;

  const url = canonical(`/blogs/${slug}`);

  return {
    title: post.title,
    description:
      post.excerpt ||
      `Read "${post.title}" on the Wefik blog — insights on web design, development and digital strategy.`,
    keywords: [
      ...(post.categories?.map((c) => c.title) ?? []),
      "wefik blog",
      "web design India",
      "digital agency Kolkata",
    ],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.excerpt ?? "",
      publishedTime: post.publishedAt,
      authors: post.author?.name ? [post.author.name] : [SEO.founder.name],
      tags: post.categories?.map((c) => c.title) ?? [],
      images: [{ url: ogImage, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      title: post.title,
      description: post.excerpt ?? "",
      images: [ogImage],
    },
  };
}

export async function generateStaticParams() {
  const posts = await getAllBlogs();
  return posts.map((post) => ({ slug: post.slug.current }));
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);

  if (!post) notFound();

  const url = canonical(`/blogs/${slug}`);
  const ogImage = post.coverImage?.asset
    ? urlFor(post.coverImage).width(1200).height(630).url()
    : `${SEO.domain}/opengraph-image.jpg`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}/#article`,
    url,
    headline: post.title,
    description: post.excerpt ?? "",
    image: ogImage,
    datePublished: post.publishedAt,
    // Last edit in the CMS, never earlier than the publish date.
    dateModified:
      post._updatedAt && post._updatedAt > post.publishedAt
        ? post._updatedAt
        : post.publishedAt,
    author: {
      "@type": "Person",
      name: post.author?.name ?? SEO.founder.name,
    },
    publisher: { "@id": `${SEO.domain}/#organization` },
    isPartOf: { "@id": `${SEO.domain}/blogs/#webpage` },
    keywords: post.categories?.map((c) => c.title).join(", ") ?? "",
    inLanguage: SEO.language,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SEO.domain },
        {
          "@type": "ListItem",
          position: 2,
          name: "Blog",
          item: canonical("/blogs"),
        },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  };

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <BlogPost post={post} url={url} />
    </main>
  );
}
