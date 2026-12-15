import React from "react";
import Image from "next/image";
import { format } from "date-fns";
import { ArrowLeft } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import { urlFor } from "@/sanity/lib/image";
import PortableTextContent from "@/components/blog/PortableTextContent";
import ShareButton from "@/components/blog/ShareButton";

export default function BlogPost({ post, url }) {
  const publishedDate = post.publishedAt
    ? new Date(post.publishedAt)
    : new Date();

  return (
    <article>
      <header className="wrap bp-head">
        <TransitionLink href="/blogs" className="more">
          <ArrowLeft size={16} aria-hidden="true" /> Back to Blog
        </TransitionLink>
        {post.categories?.length > 0 && (
          <ul className="bp-cats">
            {post.categories.map((cat) => (
              <li key={cat.slug.current}>{cat.title}</li>
            ))}
          </ul>
        )}
        <h1>{post.title}</h1>
        {post.excerpt && <p className="lead">{post.excerpt}</p>}
        <div className="bp-meta">
          <span className="bp-by">
            {post.author?.image?.asset && (
              <Image
                src={urlFor(post.author.image).width(80).height(80).url()}
                alt=""
                width={40}
                height={40}
              />
            )}
            <span>
              By <b>{post.author?.name || "Wefik Team"}</b>
            </span>
          </span>
          <time dateTime={post.publishedAt}>
            {format(publishedDate, "MMMM dd, yyyy")}
          </time>
          <ShareButton
            url={url}
            title={post.title}
            text={post.excerpt ?? ""}
            variant="pill"
          />
        </div>
      </header>

      {post.coverImage?.asset && (
        <div className="wrap">
          <div className="bp-cover">
            <Image
              src={urlFor(post.coverImage).url()}
              alt={post.coverImage.alt || post.title}
              fill
              sizes="(max-width: 1280px) 100vw, 1232px"
              {...(post.coverImage?.asset?.metadata?.lqip
                ? {
                    placeholder: "blur",
                    blurDataURL: post.coverImage.asset.metadata.lqip,
                  }
                : {})}
              priority
            />
          </div>
        </div>
      )}

      <div className="wrap bp-body">
        <PortableTextContent value={post.body} />
      </div>

      <aside className="wrap bp-next" aria-label="Start a project">
        <div className="cr-empty">
          <span className="ct-glow" aria-hidden="true" />
          <h2>Ready to build something together?</h2>
          <p>
            Tell us about your project. We reply to every enquiry within 24
            hours.
          </p>
          <TransitionLink href="/contact" className="ct-btn">
            Start a project
            <i aria-hidden="true">
              <ArrowRightIcon />
            </i>
          </TransitionLink>
        </div>
      </aside>
    </article>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
