"use client";

import { useState } from "react";
import { ArrowUpRight, Star } from "lucide-react";
import { AMBITIONBOX } from "@/lib/ambitionbox";
import { useT } from "@/i18n/client";

// AmbitionBox's official ratings badge on a white tile, so it reads the same
// in light and dark themes. If AmbitionBox can't serve the image, a plain
// "Read our reviews" link takes its place, so the spot never looks broken.
export default function AmbitionBadge({ className = "" }) {
  const [failed, setFailed] = useState(false);
  const { t } = useT();

  if (failed) {
    return (
      <a
        href={AMBITIONBOX.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`text-text-primary hover:border-text-subtle bg-bg-card inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-5 py-3 text-[15px] font-medium transition-colors ${className}`}
      >
        <Star size={16} className="text-accent" aria-hidden="true" />
        {t(
          "client.common.ambition.fallback",
          "Read our reviews on AmbitionBox"
        )}
        <ArrowUpRight size={15} aria-hidden="true" />
      </a>
    );
  }

  return (
    <a
      href={AMBITIONBOX.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t(
        "client.common.ambition.aria",
        "WEFIK ratings and employee reviews on AmbitionBox (opens in a new tab)"
      )}
      className={`inline-flex rounded-2xl bg-white p-3 shadow-[0_10px_30px_-14px_rgb(0_0_0_/_0.35)] ring-1 ring-black/5 transition-transform hover:-translate-y-0.5 ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={AMBITIONBOX.badge}
        alt={t("client.common.ambition.alt", "WEFIK ratings on AmbitionBox")}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer-when-downgrade"
        onError={() => setFailed(true)}
        className="block h-auto max-h-28 w-auto max-w-full"
      />
    </a>
  );
}
