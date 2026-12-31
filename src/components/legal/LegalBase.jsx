"use client";

import { usePathname } from "next/navigation";
import TransitionLink from "@/components/ui/TransitionLink";

const legalLinks = [
  { name: "Privacy Policy", href: "/legal/privacy-policy" },
  { name: "Terms & Conditions", href: "/legal/terms" },
  { name: "Cookie Policy", href: "/legal/cookiepolicy" },
  { name: "Imprint", href: "/legal/imprint" },
  { name: "Refund & Cancellation", href: "/legal/refund-cancellation-policy" },
  { name: "Data Protection", href: "/legal/data-protection" },
  { name: "Brand & Asset Library", href: "/legal/brand-assets" },
  { name: "Report a Security Issue", href: "/security" },
];

// `wide` drops the reading measure: the brand library needs the full column
// for its asset grid, every other legal page wants prose width.
export default function LegalBase({
  title,
  children,
  lastUpdated,
  eyebrow = "Legal",
  intro,
  actions,
  wide = false,
}) {
  const pathname = usePathname();
  return (
    <main id="main">
      <header className="wrap page-hero">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {intro && <p className="lead">{intro}</p>}
        {actions}
        {/* The prose pages keep the lead-sized line they have always had; on
            the wide page it follows the buttons, where that size is too heavy. */}
        {lastUpdated && (
          <p className={wide ? "ba-updated" : "lead"}>
            Last updated: {lastUpdated}
          </p>
        )}
      </header>
      <div className="wrap grid gap-12 pb-24 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Legal pages" className="h-max lg:sticky lg:top-28">
          <p className="brands-label mb-3">Legal pages</p>
          <ul className="space-y-1">
            {legalLinks.map((l) => (
              <li key={l.href}>
                <TransitionLink
                  href={l.href}
                  aria-current={pathname === l.href ? "page" : undefined}
                  className={`block py-1.5 text-sm ${
                    pathname === l.href
                      ? "text-accent font-medium"
                      : "text-text-subtle hover:text-text-primary"
                  }`}
                >
                  {l.name}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>
        <article
          className={
            wide
              ? undefined
              : "text-text-muted max-w-3xl text-[16px] leading-[1.75]"
          }
        >
          {children}
        </article>
      </div>
    </main>
  );
}
