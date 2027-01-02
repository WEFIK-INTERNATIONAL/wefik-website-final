import { ArrowUpRight } from "lucide-react";
import { STARTUP_INDIA } from "@/lib/registrations";
import { getT } from "@/i18n/server";

// About page: Startup India, in the same card style as the MSME registration.
export default function StartupIndiaBadge({ className = "" }) {
  const t = getT();
  const [w, h] = STARTUP_INDIA.logoSize;
  return (
    <div
      className={`bg-bg-card flex flex-col gap-5 rounded-3xl border border-[var(--line)] p-6 sm:flex-row sm:items-center sm:justify-between md:p-7 ${className}`}
    >
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={STARTUP_INDIA.logo}
          alt="Startup India"
          width={w}
          height={h}
          className="h-[34px] w-auto shrink-0"
        />
        <span
          className="hidden h-10 w-px bg-[var(--line)] sm:block"
          aria-hidden="true"
        />
        <div>
          <p className="text-text-primary text-[17px] font-semibold">
            {STARTUP_INDIA.label}
          </p>
          <p className="text-text-muted mt-0.5 text-[14px]">
            {t(
              "agency.startupIndia.programme",
              "Government of India's startup programme (DPIIT)"
            )}
          </p>
        </div>
      </div>
      <a
        href={STARTUP_INDIA.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-accent hover:text-accent-bright inline-flex items-center gap-1 text-[14px] font-medium underline decoration-1 underline-offset-[3px]"
      >
        {t("agency.startupIndia.verify", "Verify us on Startup India")}{" "}
        <ArrowUpRight size={14} aria-hidden="true" />
      </a>
    </div>
  );
}
