const key = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

// "Home Featured Work" entries type their own slug in the CMS, so it may not
// match a real project. Link to the project when there is one (ignoring
// hyphens and case), otherwise to the full list, never to a missing page.
export function featuredWorkHref(featured, works) {
  const wanted = key(featured.slug?.current);
  const match = wanted && works.find((w) => key(w.slug?.current) === wanted);
  return match ? `/works/${match.slug.current}` : "/works";
}

// Home page slots whose CMS "Home Featured Work" entry is shown as a real
// case study instead (CMS title, with spaces and dots ignored -> work slug).
// Takes effect only when that case study exists, so nothing breaks if it is
// renamed or removed.
export const HOME_FEATURED_SWAPS = {
  zoroxlandingpage: "bollywood-bites",
  techverse20: "adsoc",
};

export function featuredSwap(featured, works) {
  const slug = HOME_FEATURED_SWAPS[key(featured.title)];
  return (slug && works.find((w) => w.slug?.current === slug)) || null;
}
