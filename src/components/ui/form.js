// Shared look for the site's forms, matching the careers application form
// (.ap-field in studio.css) and the dropdown (.sf-btn): readable sentence-case
// labels, soft rounded fields and the lime focus ring.

export const FIELD =
  "border-[var(--line)] dark:border-white/12 bg-bg-primary text-text-primary placeholder:text-text-subtle/75 hover:border-text-subtle focus:border-text-primary w-full rounded-2xl border px-4 py-3.5 text-[15px] leading-relaxed transition-[border-color,box-shadow] duration-200 outline-none focus:shadow-[0_0_0_4px_rgb(163_230_53_/_0.3)]";

export const LABEL = "text-text-primary mb-2 block text-[13px] font-medium";

export const HINT = "text-text-subtle mt-2 text-[13px] leading-relaxed";

export const SUBMIT =
  "group inline-flex h-13 shrink-0 items-center justify-center gap-3 rounded-full bg-[linear-gradient(135deg,#a3e635,#4d7c0f)] px-7 text-[15px] font-medium text-[#0f1a05] shadow-[0_14px_30px_-10px_rgb(77_124_15_/_0.7)] transition-transform duration-300 hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-60";
