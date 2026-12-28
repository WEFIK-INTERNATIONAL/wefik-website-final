import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { ThemeSwitcher } from "@/components/ui/ThemeSwitcher";
import { isPortalEnabled } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: { default: "WEFIK Workspace", template: "%s · WEFIK Workspace" },
  robots: {
    index: false,
    follow: false,
  },
};

export default function PortalLayout({ children }) {
  if (!isPortalEnabled()) {
    notFound();
  }

  return (
    <ThemeProvider>
      <div className="flex min-h-screen flex-col bg-[var(--color-bg-primary,#f5f8ee)] font-sans text-[var(--color-text-primary,#0f1a05)] transition-colors duration-200 dark:bg-[var(--color-bg-primary,#0a0a0a)] dark:text-white">
        {/* Top Portal Navigation */}
        <header className="sticky top-0 z-30 border-b border-[var(--color-border,#dde8c0)] bg-[var(--color-bg-card,#ffffff)] px-6 py-3.5 dark:border-[var(--color-border,#1e1e1e)] dark:bg-[var(--color-bg-card,#141414)]">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <Link href="/portal" className="flex items-center gap-3" aria-label="WEFIK Workspace home">
              {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
              <img src="/brand/wefik-logo-horizontal-dark.svg" alt="WEFIK" width="72" height="26" className="h-[26px] w-auto dark:hidden" />
              {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
              <img src="/brand/wefik-logo-horizontal-light.svg" alt="WEFIK" width="72" height="26" className="hidden h-[26px] w-auto dark:block" />
              <span className="border-l border-[var(--color-border,#dde8c0)] pl-3 text-sm font-semibold text-[var(--color-text-muted,#5a6e3a)] dark:border-[#2a2a2a] dark:text-[var(--color-text-muted,#c8ccd4)]">
                Workspace
              </span>
            </Link>

            <div className="flex items-center gap-3">
              <ThemeSwitcher />
            </div>
          </div>
        </header>

        {/* Main Portal Viewport */}
        <main id="main" className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 md:p-8">
          {children}
        </main>

        {/* Portal Footer */}
        <footer className="border-t border-[var(--color-border,#dde8c0)] px-6 py-4 text-center text-xs text-[var(--color-text-subtle,#8fa060)] dark:border-[var(--color-border,#1e1e1e)] dark:text-[var(--color-text-subtle,#666666)]">
          WEFIK Workspace &copy; {new Date().getFullYear()} &bull; For the
          WEFIK team only &bull; Every sign-in is recorded
        </footer>
      </div>
    </ThemeProvider>
  );
}
