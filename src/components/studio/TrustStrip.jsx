import AmbitionBadge from "@/components/ui/AmbitionBadge";
import { AMBITIONBOX } from "@/lib/ambitionbox";

// Home page: a slim strip with WEFIK's live AmbitionBox rating, placed after
// the client testimonials so visitors see both sides of working with us.
export default function TrustStrip() {
  return (
    <section className="wrap" aria-labelledby="trust-strip-title">
      <div className="bg-bg-secondary flex flex-col gap-6 rounded-[2rem] border border-[var(--line)] p-7 md:flex-row md:items-center md:justify-between md:p-10">
        <div className="max-w-xl">
          <p className="eyebrow">Rated by our team</p>
          <h2
            id="trust-strip-title"
            className="text-text-primary mt-3 text-[26px] leading-tight font-semibold tracking-[-0.02em] md:text-[32px]"
          >
            See what it&apos;s like to work with WEFIK.
          </h2>
          <p className="text-text-muted mt-3 text-[15px] leading-relaxed md:text-base">
            Honest ratings and reviews from the people who build with us, on{" "}
            <a
              href={AMBITIONBOX.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent font-medium underline underline-offset-4"
            >
              AmbitionBox
            </a>
            .
          </p>
        </div>
        <AmbitionBadge className="shrink-0 self-start md:self-center" />
      </div>
    </section>
  );
}
