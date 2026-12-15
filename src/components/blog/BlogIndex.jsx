import React from "react";
import BlogCard from "@/components/blog/BlogCard";
import BlogGrid from "@/components/blog/BlogGrid";
import AuditBanner from "@/components/ui/AuditBanner";

export default function BlogIndex({ posts }) {
  const [featuredPost, ...otherPosts] = posts;
  const topics = [
    ...new Set(posts.flatMap((p) => (p.categories || []).map((c) => c.title))),
  ];

  return (
    <>
      <header className="wrap page-hero">
        <p className="eyebrow">Insights &amp; stories</p>
        <h1>
          The Wefik <span className="prod-accent">Journal.</span>
        </h1>
        <p className="lead">
          Our latest thoughts on digital innovation, design trends and the
          future of web experiences.
        </p>
        {posts.length > 0 && (
          <ul className="cr-facts">
            <li>
              {posts.length} {posts.length === 1 ? "article" : "articles"}
            </li>
            {topics.length > 0 && (
              <li>
                {topics.length} {topics.length === 1 ? "topic" : "topics"}
              </li>
            )}
          </ul>
        )}
      </header>

      <section className="wrap bl-sec" aria-label="Articles">
        {posts.length > 0 ? (
          <>
            <BlogCard post={featuredPost} featured />
            {otherPosts.length > 0 && (
              <>
                <h2 className="bl-sub">More articles</h2>
                <BlogGrid posts={otherPosts} />
              </>
            )}
          </>
        ) : (
          <div className="cr-empty">
            <span className="ct-glow" aria-hidden="true" />
            <h2>Our first stories are on the way.</h2>
            <p>
              We are writing about web design, development and growth. Check
              back soon, or book a call and we will talk it through in person.
            </p>
          </div>
        )}
      </section>

      <AuditBanner />
    </>
  );
}
