// t(key, "English text", { vars }) returns the current language's text for
// key, or the English text when that language has none yet. English text
// stays inline in the components, so the English site never changes.
export function makeT(dict) {
  return function t(key, fallback, vars) {
    // A language may set a piece to "" on purpose (word order differs).
    const raw =
      (dict && typeof dict[key] === "string" ? dict[key] : fallback) || "";
    if (!vars) return raw;
    return raw.replace(/\{(\w+)\}/g, (m, k) =>
      k in vars ? String(vars[k]) : m
    );
  };
}

/**
 * Marks a translatable string held in a module-level constant:
 * const ITEMS = [m("home.builds.websites", "Websites")] and, when rendering,
 * t(item.key, item.en). Lets the extractor find every string.
 */
export const m = (key, en) => ({ key, en });
