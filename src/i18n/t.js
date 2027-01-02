// t(key, "English text", { vars }) returns the current language's text for
// key, or the English text when that language has none yet. English text
// stays inline in the components, so the English site never changes.
export function makeT(dict) {
  return function t(key, fallback, vars) {
    const raw = (dict && dict[key]) || fallback || "";
    if (!vars) return raw;
    return raw.replace(/\{(\w+)\}/g, (m, k) =>
      k in vars ? String(vars[k]) : m
    );
  };
}
