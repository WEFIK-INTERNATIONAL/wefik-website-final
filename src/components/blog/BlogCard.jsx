"use client";

import React from "react";
import Image from "next/image";
import TransitionLink from "../ui/TransitionLink";
import { format } from "date-fns";
import { ArrowUpRight } from "lucide-react";
import { urlFor } from "@/sanity/lib/image";
import ShareButton from "@/components/blog/ShareButton";
import { canonical } from "@/lib/seo";

// Cover colours when a post has no image, picked from the title so a post
// keeps the same look on every visit.
const TONES = ["is-lime", "is-cyan", "is-rose", "is-deep"];
const toneFor = (t = "") =>
  TONES[[...t].reduce((n, c) => n + c.charCodeAt(0), 0) % TONES.length];

function Author({ author, date, dateTime }) {
  return (
    <div className="bl-author">
      {author?.image?.asset ? (
        <Image
          src={urlFor(author.image).width(80).height(80).auto("format").url()}
          alt={author.name}
          width={32}
          height={32}
        />
      ) : (
        <span aria-hidden="true">{(author?.name || "W").charAt(0)}</span>
      )}
      <div>
        <b>{author?.name || "Wefik Team"}</b>
        <time dateTime={dateTime}>{date}</time>
      </div>
    </div>
  );
}

export default function BlogCard({ post, featured = false }) {
  const publishedDate = post.publishedAt
    ? new Date(post.publishedAt)
    : new Date();
  const date = format(publishedDate, "MMM d, yyyy");
  const href = `/blogs/${post.slug.current}`;
  const category = post.categories?.[0]?.title;

  return (
    <TransitionLink
      href={href}
      className={`bl-card${featured ? " is-featured" : ""}`}
    >
      <div
        className={`bl-cover ${post.coverImage?.asset ? "" : toneFor(post.title)}`}
      >
        {post.coverImage?.asset ? (
          <Image
            src={urlFor(post.coverImage)
              .width(featured ? 1400 : 900)
              .height(featured ? 875 : 563)
              .auto("format")
              .url()}
            alt={post.coverImage.alt || post.title}
            fill
            {...(post.coverImage?.asset?.metadata?.lqip
              ? {
                  placeholder: "blur",
                  blurDataURL: post.coverImage.asset.metadata.lqip,
                }
              : {})}
            sizes={
              featured
                ? "(max-width: 1024px) 100vw, 60vw"
                : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            }
          />
        ) : (
          <span className="bl-cover-title" aria-hidden="true">
            {category || "Wefik"}
          </span>
        )}
        {featured && <span className="bl-badge">Latest</span>}
      </div>

      <div className="bl-body">
        {category && <span className="bl-cat">{category}</span>}
        {featured ? <h2>{post.title}</h2> : <h3>{post.title}</h3>}
        {post.excerpt && <p>{post.excerpt}</p>}
        <div className="bl-foot">
          <Author
            author={post.author}
            date={date}
            dateTime={post.publishedAt}
          />
          <span className="pc-go" aria-hidden="true">
            <ArrowUpRight size={18} />
          </span>
        </div>
      </div>
    </TransitionLink>
  );
}
