// Shared class names for the portal screens, taken from the original
// sign-in and portal pages so every screen looks the same.

export const card =
  "rounded-2xl border border-[var(--color-border,#e1e3e1)] bg-[var(--color-bg-card,#ffffff)] shadow-sm dark:border-[var(--color-border,#1e1e1e)] dark:bg-[var(--color-bg-card,#141414)]";

export const label =
  "mb-1.5 block text-xs font-semibold text-[var(--color-text-muted,#3b3f3c)] dark:text-[var(--color-text-muted,#c8ccd4)]";

export const input =
  "w-full rounded-xl border border-[var(--color-border,#e1e3e1)] bg-[var(--color-bg-primary,#f9f9f9)] px-3.5 py-3 text-xs text-[var(--color-text-primary,#1c1c1c)] focus:ring-1 focus:ring-[var(--color-accent,#51731a)] focus:outline-none dark:border-[var(--color-border,#262626)] dark:bg-[var(--color-bg-primary,#0a0a0a)] dark:text-white";

export const primaryButton =
  "flex items-center justify-center gap-2 rounded-xl bg-[var(--color-accent,#51731a)] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover,#3a5212)] disabled:opacity-50";

export const secondaryButton =
  "inline-flex items-center gap-2 rounded-xl border border-[var(--color-border,#e1e3e1)] px-4 py-2 text-xs font-semibold text-[var(--color-text-primary,#1c1c1c)] transition-colors hover:bg-[var(--color-bg-secondary,#edefec)] disabled:opacity-50 dark:border-[var(--color-border,#262626)] dark:text-white dark:hover:bg-[var(--color-bg-secondary,#1a1a1a)]";

export const muted =
  "text-xs text-[var(--color-text-muted,#3b3f3c)] dark:text-[var(--color-text-muted,#c8ccd4)]";

export const pill =
  "inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border,#e1e3e1)] bg-[var(--color-bg-secondary,#edefec)] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[var(--color-text-primary,#1c1c1c)] uppercase dark:border-[#2a2a2a] dark:bg-[#1a1a1a] dark:text-white";

export const errorBox =
  "flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-600 dark:text-red-400";

export const okBox =
  "flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-400";

export const tableHead =
  "border-b border-[var(--color-border,#e1e3e1)] bg-[var(--color-bg-secondary,#edefec)] text-[var(--color-text-muted,#3b3f3c)] dark:border-[var(--color-border,#222222)] dark:bg-[var(--color-bg-secondary,#161616)] dark:text-[var(--color-text-muted,#c8ccd4)]";

export const tableBody =
  "divide-y divide-[var(--color-border,#e1e3e1)] dark:divide-[var(--color-border,#1e1e1e)]";

export const tile =
  "group relative flex flex-col justify-between rounded-2xl border border-[var(--color-border,#e1e3e1)] bg-[var(--color-bg-card,#ffffff)] p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-black/15 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent,#3f5c10)] dark:border-[var(--color-border,#1e1e1e)] dark:bg-[var(--color-bg-card,#141414)] dark:hover:border-white/20";

export const tileIcon =
  "mb-4 flex h-11 w-11 items-center justify-center rounded-xl ring-1 ring-inset";

export const tileFoot =
  "mt-5 flex items-center justify-between border-t border-[var(--color-border,#e1e3e1)] pt-3 text-xs font-semibold text-[var(--color-text-muted,#3b3f3c)] transition-colors group-hover:text-[var(--color-text-primary,#1c1c1c)] dark:border-[var(--color-border,#1e1e1e)] dark:text-[var(--color-text-muted,#c8ccd4)] dark:group-hover:text-white";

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
    return {
      ok: false,
      status: 0,
      data: { error: "Network error. Try again." },
    };
  }
}

// Soft colour tones that tell areas apart at a glance. Brand green is kept
// for primary actions, so it still stands out where it matters.
export const TONES = {
  blue: "bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/20",
  violet:
    "bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/20",
  amber:
    "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20",
  rose: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/20",
  teal: "bg-teal-50 text-teal-700 ring-teal-200 dark:bg-teal-500/10 dark:text-teal-300 dark:ring-teal-500/20",
  indigo:
    "bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/20",
  slate:
    "bg-slate-100 text-slate-700 ring-slate-200 dark:bg-white/5 dark:text-slate-200 dark:ring-white/10",
  orange:
    "bg-orange-50 text-orange-700 ring-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-500/20",
};
const TONE_LIST = Object.keys(TONES);
/** A stable tone for any name (used for custom apps). */
export const toneFor = (name = "") =>
  TONE_LIST[
    [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) %
      TONE_LIST.length
  ];

export const navLink =
  "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--color-text-muted,#3b3f3c)] transition-colors hover:bg-black/5 hover:text-[var(--color-text-primary,#1c1c1c)] dark:text-[var(--color-text-muted,#c8ccd4)] dark:hover:bg-white/5 dark:hover:text-white";
export const navLinkActive =
  "bg-black/[0.06] text-[var(--color-text-primary,#1c1c1c)] dark:bg-white/10 dark:text-white";
