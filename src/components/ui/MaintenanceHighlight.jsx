import {
  ArrowRight,
  ShieldCheck,
  Gauge,
  RefreshCw,
  DatabaseBackup,
  Activity,
  PencilRuler,
} from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";

// Highlights WEFIK's website maintenance service: best value, affordable plans.
const FEATURES = [
  [RefreshCw, "Updates & patches"],
  [DatabaseBackup, "Backups & recovery"],
  [ShieldCheck, "Security monitoring"],
  [Gauge, "Speed optimisation"],
  [Activity, "Uptime monitoring"],
  [PencilRuler, "Content & design changes"],
];

const BADGES = ["Most affordable plans", "Experienced team", "Any platform"];

export default function MaintenanceHighlight({ className = "" }) {
  return (
    <section
      aria-labelledby="maintenance-title"
      className={`px-5 py-16 md:px-10 md:py-24 lg:px-16 ${className}`}
    >
      <div className="border-border bg-bg-card relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border p-8 md:p-12 lg:p-16">
        <div
          aria-hidden="true"
          className="bg-accent/10 pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full blur-3xl"
        />
        <div className="relative grid items-center gap-10 xl:grid-cols-[1.2fr_1fr] xl:gap-16">
          <div>
            <span className="font-accent text-accent text-[10px] font-bold tracking-[0.3em] uppercase">
              Website Maintenance
            </span>
            <h2
              id="maintenance-title"
              className="font-big text-text-primary mt-5 leading-[0.95] font-black tracking-tight uppercase"
              style={{ fontSize: "clamp(2.2rem, 5vw, 4.25rem)" }}
            >
              Website maintenance done right.{" "}
              <span className="text-accent">For less.</span>
            </h2>
            <p className="text-text-muted mt-5 max-w-xl text-base leading-relaxed md:text-lg">
              Maintenance is what we do best. Our experienced team keeps your
              website fast, secure and up to date with some of the most
              affordable maintenance plans around, for WordPress, Shopify and
              custom sites, including ones we didn&apos;t build.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {BADGES.map((b) => (
                <li
                  key={b}
                  className="border-accent/40 bg-accent/10 text-text-primary rounded-full border px-4 py-1.5 text-sm font-semibold"
                >
                  {b}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <TransitionLink
                href="/expertise/website-maintenance"
                className="group bg-accent text-bg-primary inline-flex h-14 items-center justify-center gap-3 rounded-full px-8 text-[15px] font-bold whitespace-nowrap transition-all duration-300 hover:-translate-y-0.5"
              >
                Explore Website Maintenance
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </TransitionLink>
              <TransitionLink
                href="/free-website-audit"
                className="text-text-primary hover:text-accent text-sm font-semibold whitespace-nowrap underline decoration-current/40 underline-offset-4 transition-colors"
              >
                Or get a free website audit
              </TransitionLink>
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {FEATURES.map(([Icon, label]) => (
              <li
                key={label}
                className="border-border bg-bg-primary text-text-primary flex items-center gap-3 rounded-2xl border px-4 py-3.5 font-semibold"
              >
                <span className="bg-accent text-bg-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
                  <Icon size={15} />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
