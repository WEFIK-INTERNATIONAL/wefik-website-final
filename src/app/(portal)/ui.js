// Shared class names for the portal screens, taken from the original
// sign-in and portal pages so every screen looks the same.

export const card =
  "rounded-2xl border border-[var(--color-border,#dde8c0)] bg-[var(--color-bg-card,#ffffff)] shadow-sm dark:border-[var(--color-border,#1e1e1e)] dark:bg-[var(--color-bg-card,#141414)]";

export const label =
  "mb-1.5 block text-xs font-semibold text-[var(--color-text-muted,#5a6e3a)] dark:text-[var(--color-text-muted,#c8ccd4)]";

export const input =
  "w-full rounded-xl border border-[var(--color-border,#dde8c0)] bg-[var(--color-bg-primary,#f5f8ee)] px-3.5 py-3 text-xs text-[var(--color-text-primary,#0f1a05)] focus:ring-1 focus:ring-[var(--color-accent,#51731a)] focus:outline-none dark:border-[var(--color-border,#262626)] dark:bg-[var(--color-bg-primary,#0a0a0a)] dark:text-white";

export const primaryButton =
  "flex items-center justify-center gap-2 rounded-xl bg-[var(--color-accent,#51731a)] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover,#3a5212)] disabled:opacity-50";

export const secondaryButton =
  "inline-flex items-center gap-2 rounded-xl border border-[var(--color-border,#dde8c0)] px-4 py-2 text-xs font-semibold text-[var(--color-text-primary,#0f1a05)] transition-colors hover:bg-[var(--color-bg-secondary,#eef4de)] disabled:opacity-50 dark:border-[var(--color-border,#262626)] dark:text-white dark:hover:bg-[var(--color-bg-secondary,#1a1a1a)]";

export const muted =
  "text-xs text-[var(--color-text-muted,#5a6e3a)] dark:text-[var(--color-text-muted,#c8ccd4)]";

export const pill =
  "inline-flex items-center gap-2 rounded-full bg-[var(--color-accent-subtle,#d4f07a)] px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-[var(--color-accent,#51731a)] uppercase dark:bg-[var(--color-accent-subtle,#1e2e08)] dark:text-[var(--color-accent,#a3e635)]";

export const errorBox =
  "flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-600 dark:text-red-400";

export const okBox =
  "flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-400";

export const tableHead =
  "border-b border-[var(--color-border,#dde8c0)] bg-[var(--color-bg-secondary,#eef4de)] text-[var(--color-text-muted,#5a6e3a)] dark:border-[var(--color-border,#222222)] dark:bg-[var(--color-bg-secondary,#161616)] dark:text-[var(--color-text-muted,#c8ccd4)]";

export const tableBody =
  "divide-y divide-[var(--color-border,#dde8c0)] dark:divide-[var(--color-border,#1e1e1e)]";

export const tile =
  "group flex flex-col justify-between rounded-2xl border border-[var(--color-border,#dde8c0)] bg-[var(--color-bg-card,#ffffff)] p-6 shadow-sm transition-all hover:border-[var(--color-accent,#51731a)] hover:shadow-md dark:border-[var(--color-border,#1e1e1e)] dark:bg-[var(--color-bg-card,#141414)] dark:hover:border-[var(--color-accent,#a3e635)]";

export const tileIcon =
  "mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent-subtle,#d4f07a)] text-[var(--color-accent,#51731a)] dark:bg-[var(--color-accent-subtle,#1e2e08)] dark:text-[var(--color-accent,#a3e635)]";

export const tileFoot =
  "mt-4 flex items-center justify-between border-t border-[var(--color-border,#dde8c0)] pt-3 text-xs font-semibold text-[var(--color-accent,#51731a)] dark:border-[var(--color-border,#1e1e1e)] dark:text-[var(--color-accent,#a3e635)]";

/** POST/PATCH/DELETE JSON to a portal API and return { ok, data }. */
export async function sendJson(url, method, body) {
  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: { error: "Network error. Try again." } };
  }
}
