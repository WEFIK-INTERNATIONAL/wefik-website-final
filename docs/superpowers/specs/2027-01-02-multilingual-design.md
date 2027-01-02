# wefik.in in six languages

## Intent
Reach and convert native readers: English (default), Bengali, Chinese
(Simplified), Hindi, Arabic, Spanish. Each language is written natively (a
re-written song, not a dub): same facts, prices and promises, but its own
headlines, rhythm and search phrases. Goals: more search visibility per
country, a better first impression, no extra weight on the site.

## Decisions (owner)
- Languages: en (default, unprefixed), bn, zh, hi, ar, es (Spanish over
  Portuguese: more speakers).
- Rollout in waves. Wave 1: site shell (nav, footer), home, services (index
  + each service), products (index + each product), about, contact,
  careers. Later waves: industries, solutions, locations; case studies; SEO
  pages and blogs.
- No word-for-word translation. Native copy per language.
- Location: suggest, never redirect. Country from the hosting request
  (Vercel's country header); no permission prompt, no cookies for tracking,
  nothing stored about the visitor beyond their own dismiss/choice.
- Switcher: professional, light, in the nav and footer, same-page switching.

## Approach (chosen over: moving every route under app/[lang]; client-side
## machine translation)
- URLs: /bn/..., /zh/..., /hi/..., /ar/..., /es/...; English stays at /.
- app/(site)/[lang]/... mirrors only pages that are translated, statically
  generated for the five locales (dynamicParams false). English routes stay
  where they are, so the English site does not change.
- Page components take a `lang`; English data files stay the source, and
  per-locale content files override text fields by slug/key, falling back to
  English for anything not yet written.
- UI strings in per-locale dictionaries, loaded on the server; client
  components get only the strings they need.
- Arabic: dir="rtl" on the page wrapper and shell, with mirrored layout.
- Fonts for Bengali, Devanagari, Arabic and CJK load only on those versions.
- SEO: localized metadata, hreflang alternates (incl. x-default) on every
  translated page, all language URLs in the sitemap.
- Suggestion card: small, bottom corner, written in the visitor's language,
  two buttons (switch / stay), dismissal remembered in localStorage.

## Non-goals / anti-goals
- No automatic redirect by location or browser language.
- No machine-translated-feel copy; no changed facts, prices or legal terms.
- Legal pages stay binding in English (later wave: native summary on top).
- No heavier pages for English visitors.

## Left to the builder
String extraction shape, font choices per script, switcher visuals within
the site's design tokens.
