"use client";

import { useState } from "react";
import WorkFolder from "@/components/studio/WorkFolder";
import { urlFor } from "@/sanity/lib/image";

const PAGE_SIZE = 6;

const toFolder = (w) => ({
  href: `/works/${w.slug.current}`,
  title: w.title,
  subtitle: w.tags?.slice(0, 3).join(" · ") || w.description,
  badge: w.completedAt
    ? String(new Date(w.completedAt).getFullYear())
    : w.category?.title,
  image: w.coverImage?.asset
    ? urlFor(w.coverImage).width(900).height(675).auto("format").url()
    : (w.cover?.src ?? null),
});

export default function WorksGallery({ initialWorks, categories }) {
  const [category, setCategory] = useState("All");
  const [count, setCount] = useState(PAGE_SIZE);
  const works = initialWorks.filter(
    (w) =>
      w.slug?.current && (category === "All" || w.category?.title === category)
  );
  const shown = works.slice(0, count);

  return (
    <section className="wrap" style={{ paddingBottom: 96 }}>
      {categories.length > 1 && (
        <div className="chips" role="group" aria-label="Filter by category">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={c === category}
              onClick={() => {
                setCategory(c);
                setCount(PAGE_SIZE);
              }}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      {shown.length ? (
        <div className="fc-grid" style={{ marginTop: 28 }}>
          {shown.map((w) => (
            <WorkFolder key={w.slug.current} {...toFolder(w)} />
          ))}
        </div>
      ) : (
        <p className="lead" style={{ paddingBlock: 48 }}>
          Case studies are being added. Meanwhile, ask us for work samples.
        </p>
      )}
      {works.length > shown.length && (
        <p style={{ textAlign: "center", marginTop: 40 }}>
          <span className="chips" style={{ justifyContent: "center" }}>
            <button
              type="button"
              onClick={() => setCount((n) => n + PAGE_SIZE)}
            >
              Load more ({works.length - shown.length})
            </button>
          </span>
        </p>
      )}
    </section>
  );
}
