import { ArrowRight, Check } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import { AUDIT_AREAS, AUDIT_PATH } from "@/lib/audit";

// Promotional banner for the Free Website Audit offer.
export default function AuditBanner({ className = "" }) {
  return (
    <section
      aria-labelledby="audit-banner-title"
      className={`px-5 py-16 md:px-10 md:py-24 lg:px-16 ${className}`}
    >
      <div className="bg-accent-bright relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] p-8 text-black md:p-12 lg:p-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-24 h-96 w-96 rounded-full bg-white/25 blur-3xl"
        />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          <div>
            <span className="font-accent inline-flex items-center gap-2 rounded-full bg-black px-4 py-1.5 text-[10px] font-bold tracking-[0.3em] text-white uppercase">
              <span className="bg-accent-bright h-1.5 w-1.5 rounded-full" />
              Free Website Audit
            </span>
            <h2
              id="audit-banner-title"
              className="font-big mt-6 leading-[0.95] font-black tracking-tight text-black uppercase"
              style={{ fontSize: "clamp(2.2rem, 5vw, 4.25rem)" }}
            >
              What&apos;s holding your website back?
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-black/75 md:text-lg">
              Get your website reviewed by the WEFIK team, free. We look at
              design, UI/UX, performance, SEO and usability, and show you
              exactly what to fix to win more customers.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <TransitionLink
                href={AUDIT_PATH}
                className="group inline-flex h-14 items-center justify-center gap-3 rounded-full bg-black px-8 text-[15px] font-bold text-white transition-all duration-300 hover:-translate-y-0.5"
              >
                Get Your Free Website Audit
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </TransitionLink>
              <span className="text-sm font-medium text-black/70">
                No cost · No obligation · Reply within 24 hours
              </span>
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {AUDIT_AREAS.map(([area]) => (
              <li
                key={area}
                className="flex items-center gap-3 rounded-2xl bg-black/[0.07] px-4 py-3.5 font-semibold text-black"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black text-white">
                  <Check size={14} />
                </span>
                {area}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
