"use client";

import { useT } from "@/i18n/client";

// Five stars filled to the rating (4.9 fills four and nine-tenths), in
// Google's review gold. The number itself is shown next to it by the caller.
const STAR =
  "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z";

export default function Stars({ rating, size = 18, className = "" }) {
  const { t } = useT();
  return (
    <span
      className={`inline-flex items-center gap-0.5 ${className}`}
      role="img"
      aria-label={t("client.common.stars.label", "{rating} out of 5 stars", {
        rating,
      })}
    >
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, rating - i));
        return (
          <span
            key={i}
            className="relative inline-block"
            style={{ width: size, height: size }}
          >
            <svg
              viewBox="0 0 24 24"
              width={size}
              height={size}
              className="absolute inset-0"
              aria-hidden="true"
            >
              <path
                d={STAR}
                fill="currentColor"
                className="text-text-subtle/25"
              />
            </svg>
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${fill * 100}%` }}
            >
              <svg
                viewBox="0 0 24 24"
                width={size}
                height={size}
                aria-hidden="true"
              >
                <path d={STAR} fill="#FBBC04" />
              </svg>
            </span>
          </span>
        );
      })}
    </span>
  );
}
