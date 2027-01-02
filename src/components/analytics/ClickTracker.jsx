"use client";

import { useEffect } from "react";
import { PRODUCTS } from "@/lib/products";
import { classifyClick, trackEvent } from "@/lib/analytics/track";

// Every external site a product links to (its app, plugin page, etc.).
const PRODUCT_HOSTS = [
  ...new Set(
    (JSON.stringify(PRODUCTS).match(/https:\/\/[^"/]+/g) || [])
      .map((u) => u.slice(8).replace(/^www\./, ""))
      .filter((h) => h !== "wefik.in")
  ),
];

// One listener for the whole site: phone, email, WhatsApp, Book a Call and
// product-site clicks are sent to the GTM dataLayer.
export default function ClickTracker() {
  useEffect(() => {
    function onClick(e) {
      const el = e.target.closest?.("a[href], [data-book-call]");
      if (!el) return;
      const hit = classifyClick(
        {
          href: el.getAttribute("href") || "",
          calLink: el.hasAttribute("data-book-call") ? "book" : "",
          text: el.textContent || el.getAttribute("aria-label") || "",
        },
        PRODUCT_HOSTS
      );
      if (!hit) return;
      const { event, ...params } = hit;
      trackEvent(event, { ...params, page_path: location.pathname });
    }
    document.addEventListener("click", onClick, { capture: true });
    return () =>
      document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
