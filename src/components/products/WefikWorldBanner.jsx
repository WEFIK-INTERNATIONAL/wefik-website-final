import { ArrowUpRight, Store } from "lucide-react";
import { WEFIK_WORLD, SLEEK } from "@/lib/wefik-world";

// Banner for WEFIK World, WEFIK's marketplace, with Sleek as "coming soon".
// Static: no motion of its own, so it can't affect scrolling smoothness.
export default function WefikWorldBanner({ className = "" }) {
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
      <div className="relative grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <div>
          <span className="bg-accent-bright font-accent inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[10px] font-bold tracking-[0.3em] text-black uppercase">
            <Store size={12} aria-hidden="true" />
            The WEFIK marketplace
          </span>
          <h2
            id="wefik-world-title"
            className="font-big text-text-primary mt-6 leading-[0.95] font-black tracking-tight uppercase"
            style={{ fontSize: "clamp(2.2rem, 5vw, 4.25rem)" }}
          >
            {WEFIK_WORLD.name}
          </h2>
          <p className="text-text-muted mt-5 max-w-xl text-base leading-relaxed md:text-lg">
            WEFIK World is where WEFIK publishes most of its products and
            exclusives: WordPress themes, plugins, HTML templates and code
            starters, with commercial licences and instant downloads.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2 text-sm">
            <li className="border-border text-text-primary rounded-full border px-4 py-1.5">
              Launched on WEFIK World
            </li>
            <li className="border-border text-text-primary rounded-full border px-4 py-1.5">
              WEFIK Exclusive
            </li>
          </ul>
          <a
            href={WEFIK_WORLD.url}
            target="_blank"
            rel="noopener"
            className="bg-accent-bright mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-black transition-opacity hover:opacity-85"
          >
            Visit WEFIK World
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>

        <div className="border-border bg-bg-primary rounded-3xl border p-6">
          <span className="font-accent text-text-muted text-[9px] font-bold tracking-[0.38em] uppercase">
            Coming soon
          </span>
          <p className="font-big text-text-primary mt-3 text-3xl font-black tracking-wide">
            {SLEEK.name}
          </p>
          <p className="text-text-muted mt-2 text-sm leading-relaxed">
            {SLEEK.summary} Coming to WEFIK World.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2 text-xs">
            {SLEEK.parts.map((part) => (
              <li
                key={part}
                className="border-border text-text-muted rounded-full border px-3 py-1"
              >
                {part}
              </li>
            ))}
            <li className="text-text-muted px-1 py-1">and more</li>
          </ul>
        </div>
      </div>
    </aside>
  );
}
