const key = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

// "Home Featured Work" entries type their own slug in the CMS, so it may not
// match a real project, or may name the wrong one (StoryFinder was saved with
// "braindx"). Link to the project whose slug matches (ignoring hyphens and
// case) only when its title agrees with the card's title; otherwise to the
// project with the same title; otherwise to the full list, never to a
// missing or wrong page.
const sameName = (a, b) => {
  const x = key(a);
  const y = key(b);
  return Boolean(x && y && (x.includes(y) || y.includes(x)));
};

export function featuredWork(featured, works) {
  const wanted = key(featured.slug?.current);
  const bySlug = wanted && works.find((w) => key(w.slug?.current) === wanted);
  if (
    bySlug &&
    (!featured.title || !bySlug.title || sameName(featured.title, bySlug.title))
  )
    return bySlug;
  return (
    (featured.title &&
      works.find(
        (w) => w.slug?.current && sameName(featured.title, w.title)
      )) ||
    null
  );
}

export function featuredWorkHref(featured, works) {
  const match = featuredWork(featured, works);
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
