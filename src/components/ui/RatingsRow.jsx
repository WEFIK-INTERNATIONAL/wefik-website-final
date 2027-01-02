"use client";

import { ArrowUpRight } from "lucide-react";
import Stars from "@/components/ui/Stars";
import { RATINGS } from "@/lib/ratings";
import { useT } from "@/i18n/client";

const PILL =
  "text-text-primary hover:border-text-subtle bg-bg-card inline-flex h-11 items-center gap-2.5 rounded-full border border-[var(--line)] px-4 text-[14px] transition-colors";

// Compact ratings for Careers, About and Socials: Google stars, AmbitionBox
// and Glassdoor, each with its logo. A client component, because the Socials
// page that shows it is one.
export default function RatingsRow({ className = "" }) {
  const { google, trustindex, ambitionbox, glassdoor } = RATINGS;
  const { t } = useT();
  return (
    <ul
      className={`flex flex-wrap items-center gap-2.5 ${className}`}
      aria-label={t("client.common.ratings.aria", "WEFIK ratings")}
    >
      <li>
        <a
          href={google.url}
          target="_blank"
          rel="noopener noreferrer"
          className={PILL}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={google.logo}
            alt=""
            width={18}
            height={18}
            className="h-[18px] w-[18px]"
          />
          <span className="font-semibold">{google.rating}</span>
          <Stars rating={google.rating} size={14} />
          <span className="text-text-subtle">
            {t("client.common.ratings.google_count", "{count} Google reviews", {
              count: google.count,
            })}
          </span>
        </a>
      </li>
      <li>
        <a
          href={trustindex.url}
          target="_blank"
          rel="noopener noreferrer"
          className={PILL}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={trustindex.logo}
            alt=""
            width={16}
            height={16}
            className="h-4 w-4"
          />
          <span className="font-semibold">{trustindex.rating}</span>
          <Stars rating={trustindex.rating} size={14} />
          <span className="text-text-subtle">Trustindex</span>
        </a>
      </li>
      <li>
        <a
          href={ambitionbox.url}
          target="_blank"
          rel="noopener noreferrer"
          className={PILL}
        >
          <span className="font-semibold">{ambitionbox.name}</span>
          <span className="text-text-subtle">
            {t("client.common.ratings.employee", "Employee ratings")}
          </span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </li>
      <li>
        <span className={`${PILL} hover:border-[var(--line)]`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={glassdoor.logo}
            alt=""
            width={16}
            height={16}
            className="h-4 w-4"
          />
          <span className="font-semibold">{glassdoor.rating}</span>
          <Stars rating={glassdoor.rating} size={14} />
          <span className="text-text-subtle">Glassdoor</span>
        </span>
      </li>
    </ul>
  );
}
