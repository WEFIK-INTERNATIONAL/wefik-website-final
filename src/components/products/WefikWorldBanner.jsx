import { ArrowUpRight, Store } from "lucide-react";
import { WEFIK_WORLD } from "@/lib/wefik-world";
import { getWefikCatalog, buildProductCards } from "@/lib/wefik-catalog";
import { getT } from "@/i18n/server";

// Banner for WEFIK World, WEFIK's marketplace, with its own logo and live
// figures from the store's catalog. Static: no motion of its own, so it
// can't affect scrolling smoothness.
export default async function WefikWorldBanner({ className = "" }) {
  const t = getT();
  const cards = buildProductCards(await getWefikCatalog());
  const live = cards.filter((p) => p.live);
  const facts = [
    [live.length, t("products.world.factLive", "products available now")],
    [
      live.filter((p) => p.price === "Free").length,
      t("products.world.factFree", "free to use"),
    ],
    [
      cards.length - live.length,
      t("products.world.factUpcoming", "in progress or coming soon"),
    ],
  ];
  const strip = live.filter((p) => p.logo).slice(0, 5);

  return (
    <aside
      aria-labelledby="wefik-world-title"
      className={`border-border bg-bg-secondary relative overflow-hidden rounded-[2rem] border p-7 md:p-12 ${className}`}
    >
      {/* soft lime glow, decoration only */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-24 h-80 w-80 rounded-full opacity-40 blur-3xl"
        style={{ background: "var(--color-accent-bright)" }}
      />
      <div className="relative grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
        <div>
          <span className="bg-accent-bright font-accent inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[10px] font-bold tracking-[0.3em] text-black uppercase">
            <Store size={12} aria-hidden="true" />
            {t("products.world.eyebrow", "The WEFIK marketplace")}
          </span>
          <h2 id="wefik-world-title" className="mt-7">
            <span className="sr-only">{WEFIK_WORLD.name}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/wefik-world/wefik-world-logo-horizontal-dark.svg"
              alt=""
              width={915}
              height={168}
              className="h-12 w-auto md:h-16 dark:hidden"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/wefik-world/wefik-world-logo-horizontal-light.svg"
              alt=""
              width={915}
              height={168}
              className="hidden h-12 w-auto md:h-16 dark:block"
            />
          </h2>
          <p className="text-text-muted mt-6 max-w-xl text-base leading-relaxed md:text-lg">
            {t(
              "products.world.text",
              "WEFIK World is where WEFIK publishes its products: WordPress plugins, browser extensions, apps, business tools and website templates, with commercial licences and instant downloads."
            )}
          </p>
          <a
            href={WEFIK_WORLD.url}
            target="_blank"
            rel="noopener"
            className="bg-accent-bright mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-black transition-opacity hover:opacity-85"
          >
            {t("products.world.visit", "Visit WEFIK World")}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>

        <div className="border-border bg-bg-primary rounded-3xl border p-6 md:p-7">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/wefik-world/wefik-world-app-icon.svg"
              alt=""
              width={44}
              height={44}
              className="h-11 w-11"
            />
            <span>
              <span className="text-text-primary block font-semibold">
                {t("products.world.cardTitle", "One team, every product")}
              </span>
              <span className="text-text-muted block text-sm">
                {t("products.world.cardText", "Made and supported by WEFIK")}
              </span>
            </span>
          </div>
          <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-[var(--line)] pt-6">
            {facts.map(([value, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd>
                  <span className="text-text-primary block text-3xl leading-none font-semibold tracking-tight md:text-4xl">
                    {value}
                  </span>
                  <span className="text-text-muted mt-2 block text-[12px] leading-snug">
                    {label}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          {strip.length > 0 && (
            <ul
              className="mt-6 flex flex-wrap gap-2 border-t border-[var(--line)] pt-6"
              aria-label={t(
                "products.world.stripLabel",
                "Some WEFIK World products"
              )}
            >
              {strip.map((p) => (
                <li
                  key={p.slug}
                  title={p.name}
                  className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-black/5"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.logo}
                    alt={p.name}
                    width={26}
                    height={26}
                    loading="lazy"
                    className="h-[26px] w-[26px] object-contain"
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </aside>
  );
}
