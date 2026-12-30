"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  Target,
  Tray,
  Briefcase,
  ClockCounterClockwise,
  UsersThree,
  SealCheck,
} from "@phosphor-icons/react";
import { navLink, navLinkActive } from "../ui";

const ICONS = {
  home: House,
  prospects: Target,
  leads: Tray,
  careers: Briefcase,
  documents: SealCheck,
  activity: ClockCounterClockwise,
  people: UsersThree,
};

// The areas this person can open, so moving around takes one click.
export default function PortalNav({ items }) {
  const path = usePathname();
  const active = (href) =>
    href === "/portal" ? path === "/portal" : path.startsWith(href);
  return (
    <nav
      aria-label="Workspace"
      className="sticky top-[57px] z-20 border-b border-[var(--color-border,#e1e3e1)] bg-[var(--color-bg-card,#ffffff)]/85 backdrop-blur dark:border-[var(--color-border,#1e1e1e)] dark:bg-[var(--color-bg-card,#141414)]/85"
    >
      <ul className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 sm:px-6 md:px-8">
        {items.map(({ id, href, label }) => {
          const Icon = ICONS[id];
          const on = active(href);
          return (
            <li key={id}>
              <Link
                href={href}
                className={`${navLink} ${on ? navLinkActive : ""} whitespace-nowrap`}
                aria-current={on ? "page" : undefined}
              >
                <Icon
                  size={16}
                  weight={on ? "duotone" : "regular"}
                  aria-hidden="true"
                />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
