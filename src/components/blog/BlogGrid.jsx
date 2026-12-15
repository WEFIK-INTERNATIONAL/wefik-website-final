"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import BlogCard from "@/components/blog/BlogCard";

const PAGE_SIZE = 6;

export default function BlogGrid({ posts = [] }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const shown = posts.slice(0, visibleCount);
  const remaining = posts.length - shown.length;

  if (posts.length === 0) return null;

  return (
    <>
      <ul className="bl-grid">
        {shown.map((post) => (
          <li key={post.slug.current}>
            <BlogCard post={post} />
          </li>
        ))}
      </ul>

      {remaining > 0 && (
        <div className="bl-more">
          <p>
            Showing {shown.length} of {posts.length} articles
          </p>
          <button
            type="button"
            className="ct-btn is-dark"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
          >
            Load {Math.min(PAGE_SIZE, remaining)} more
            <i aria-hidden="true">
              <Plus size={16} />
            </i>
          </button>
        </div>
      )}
    </>
  );
}
