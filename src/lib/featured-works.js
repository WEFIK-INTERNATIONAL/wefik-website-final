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
