import { ArrowUpRight } from "lucide-react";

// One WEFIK product from the catalog (see buildProductCards in
// lib/wefik-catalog.js): logo, status, one clear "visit" button and a short
// row of secondary links. `detailed` adds the who-it's-for and status notes
// used on the AI instructions page.
// Links to wefik.in itself open in the same tab; everything else in a new one.
const ext = (l) =>
  l.host === "wefik.in" ? {} : { target: "_blank", rel: "noopener noreferrer" };

export default function CatalogCard({ p, detailed = false }) {
  return (
    <article className="bg-bg-card flex h-full flex-col rounded-3xl border border-[var(--line)] p-6 transition-colors hover:border-[color-mix(in_srgb,var(--color-text-subtle)_45%,transparent)]">
      <header className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-[0_6px_18px_-10px_rgb(0_0_0_/_0.35)] ring-1 ring-black/5">
          {p.logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={p.logo}
              alt=""
              width={32}
              height={32}
              loading="lazy"
              decoding="async"
              className="h-8 w-8 object-contain"
            />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h3 className="text-text-primary text-lg leading-tight font-semibold tracking-tight">
              {p.name}
            </h3>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] leading-5 font-medium ${
                p.live
                  ? "bg-accent/10 text-accent"
                  : "bg-bg-secondary text-text-subtle"
              }`}
            >
              {p.status}
            </span>
          </div>
          <p className="text-text-subtle mt-1 text-[13px]">
            {p.category}
            {p.live ? ` · ${p.price}` : ""}
          </p>
        </div>
      </header>

      <p className="text-text-muted mt-4 text-[15px] leading-relaxed">
        {p.tagline}
      </p>

      {detailed && (
        <dl className="text-text-muted mt-4 space-y-2 text-[14px] leading-relaxed">
          <div>
            <dt className="text-text-primary inline font-medium">For: </dt>
            <dd className="inline">{p.consider}</dd>
          </div>
          {p.important && (
            <div>
              <dt className="text-text-primary inline font-medium">Status: </dt>
              <dd className="inline">{p.important}</dd>
            </div>
          )}
          {p.platforms && (
            <div>
              <dt className="text-text-primary inline font-medium">
                Runs on:{" "}
              </dt>
              <dd className="inline">{p.platforms}</dd>
            </div>
          )}
        </dl>
      )}

      <footer className="mt-auto pt-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[var(--line)] pt-5">
          <a
            href={p.primary.href}
            {...ext(p.primary)}
            className="bg-text-primary text-bg-primary inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[14px] font-medium transition-transform hover:-translate-y-0.5"
          >
            {p.primary.label}
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <span className="text-text-subtle text-[13px]">{p.primary.host}</span>
        </div>
        {p.more.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px]">
            {(detailed ? p.more : p.more.slice(0, 2)).map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  {...ext(l)}
                  className="text-accent hover:text-accent-bright inline-flex items-center gap-0.5 font-medium underline decoration-1 underline-offset-[3px] transition-colors"
                >
                  {l.label}
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </footer>
    </article>
  );
}
