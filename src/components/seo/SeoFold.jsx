"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import { ScrollTrigger } from "@/lib/gsap";

// A row that slides open to its links. The links are always in the HTML.
export default function SeoFold({ label, links }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div className={open ? "seo-fold is-open" : "seo-fold"}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          <span>{label}</span>
          <small aria-hidden="true">{links.length}</small>
          <span className="sr-only"> — {links.length} pages</span>
          <Plus size={20} aria-hidden="true" />
        </button>
      </h3>
      <div
        id={id}
        className="seo-body"
        // the page below has moved: scroll effects need new positions
        onTransitionEnd={(e) => {
          if (e.propertyName === "grid-template-rows") ScrollTrigger.refresh();
        }}
      >
        <div>
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <TransitionLink href={l.href}>{l.name}</TransitionLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
