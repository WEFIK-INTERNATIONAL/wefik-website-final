import { ArrowUpRight } from "lucide-react";
import MsmeMark from "@/components/ui/MsmeMark";
import { UDYAM } from "@/lib/registrations";
import { getT } from "@/i18n/server";

// About page: WEFIK's MSME (Udyam) registration with the number, which anyone
// can check on the government's Udyam verification page.
export default function MsmeBadge({ className = "" }) {
  const t = getT();
  return (
    <div
      className={`bg-bg-card flex flex-col gap-5 rounded-3xl border border-[var(--line)] p-6 sm:flex-row sm:items-center sm:justify-between md:p-7 ${className}`}
    >
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
        <MsmeMark height={30} className="text-text-primary" />
        <span
          className="hidden h-10 w-px bg-[var(--line)] sm:block"
          aria-hidden="true"
        />
        <div>
          <p className="text-text-primary text-[17px] font-semibold">
            {UDYAM.label}
          </p>
          <p className="text-text-muted mt-0.5 text-[14px]">
            {t("agency.msme.registration", "Udyam registration")}{" "}
            <span className="text-text-primary font-mono text-[13px] tracking-wide whitespace-nowrap">
              {UDYAM.number}
            </span>
          </p>
        </div>
      </div>
      <a
        href={UDYAM.verifyUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="text-accent hover:text-accent-bright inline-flex items-center gap-1 text-[14px] font-medium underline decoration-1 underline-offset-[3px]"
      >
        {t("agency.msme.verify", "Verify on the Udyam portal")}{" "}
        <ArrowUpRight size={14} aria-hidden="true" />
      </a>
    </div>
  );
}
