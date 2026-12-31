import { ArrowUpRight } from "lucide-react";
import Stars from "@/components/ui/Stars";
import AmbitionBadge from "@/components/ui/AmbitionBadge";
import { RATINGS } from "@/lib/ratings";

const TILE =
  "bg-bg-card flex h-full flex-col rounded-3xl border border-[var(--line)] p-6 md:p-7";
const LINK =
  "text-accent hover:text-accent-bright mt-auto inline-flex items-center gap-1 pt-5 text-[14px] font-medium underline decoration-1 underline-offset-[3px]";

// Home and About: "Highly rated" — client ratings on Google and Trustindex,
// employee ratings on Glassdoor and AmbitionBox (its live badge).
export default function RatingsShowcase({ className = "wrap sec" }) {
  const { google, trustindex, ambitionbox, glassdoor } = RATINGS;
  return (
    <section className={className} aria-labelledby="ratings-title">
      <div className="max-w-2xl">
        <p className="eyebrow">Highly rated</p>
        <h2
          id="ratings-title"
          className="text-text-primary mt-4 text-[32px] leading-tight font-semibold tracking-[-0.025em] md:text-[44px]"
        >
          Rated {google.rating}
          <span className="text-[#FBBC04]"> ★ </span>
          by the people we work with.
        </h2>
        <p className="text-text-muted mt-4 text-[16px] leading-relaxed">
          Clients review us on Google and Trustindex, and our team rates working
          here on Glassdoor and AmbitionBox.
        </p>
      </div>

      <ul className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <li>
          <div className={TILE}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={google.logo}
              alt="Google"
              width={36}
              height={36}
              className="h-9 w-9"
            />
            <div className="mt-5 flex items-end gap-3">
              <span className="text-text-primary text-[56px] leading-none font-semibold tracking-tight">
                {google.rating}
              </span>
              <span className="pb-1.5">
                <Stars rating={google.rating} size={20} />
              </span>
            </div>
            <p className="text-text-muted mt-3 text-[15px]">
              From {google.count} {google.label}
            </p>
            <a
              href={google.url}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK}
            >
              Read our Google reviews{" "}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </li>
        <li>
          <div className={TILE}>
            <span className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={trustindex.logo}
                alt=""
                width={32}
                height={32}
                className="h-8 w-8"
              />
              <span className="text-text-primary text-[22px] font-semibold tracking-tight">
                {trustindex.name}
              </span>
            </span>
            <div className="mt-5 flex items-end gap-3">
              <span className="text-text-primary text-[56px] leading-none font-semibold tracking-tight">
                {trustindex.rating}
              </span>
              <span className="pb-1.5">
                <Stars rating={trustindex.rating} size={20} />
              </span>
            </div>
            <p className="text-text-muted mt-3 text-[15px]">
              From {trustindex.count} {trustindex.label}
            </p>
            <a
              href={trustindex.url}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK}
            >
              Read our Trustindex reviews{" "}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </li>

        <li>
          <div className={TILE}>
            <span className="text-text-primary text-[22px] leading-9 font-semibold tracking-tight">
              {ambitionbox.name}
            </span>
            <div className="mt-5">
              <AmbitionBadge />
            </div>
            <p className="text-text-muted mt-3 text-[15px]">
              {ambitionbox.label}, updated live by AmbitionBox
            </p>
            <a
              href={ambitionbox.url}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK}
            >
              Read employee reviews{" "}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </li>

        <li>
          <div className={TILE}>
            <span className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={glassdoor.logo}
                alt=""
                width={32}
                height={32}
                className="h-8 w-8"
              />
              <span className="text-text-primary text-[22px] font-semibold tracking-tight">
                {glassdoor.name}
              </span>
            </span>
            <div className="mt-5 flex items-end gap-3">
              <span className="text-text-primary text-[56px] leading-none font-semibold tracking-tight">
                {glassdoor.rating}
              </span>
              <span className="pb-1.5">
                <Stars rating={glassdoor.rating} size={20} />
              </span>
            </div>
            <p className="text-text-muted mt-3 text-[15px]">
              {glassdoor.label}, out of 5
            </p>
          </div>
        </li>
      </ul>
      <p className="text-text-subtle mt-4 text-[12px]">
        Google, Trustindex and Glassdoor ratings as of {google.checked}. The
        Google count covers all WEFIK Google Business listings.
      </p>
    </section>
  );
}
