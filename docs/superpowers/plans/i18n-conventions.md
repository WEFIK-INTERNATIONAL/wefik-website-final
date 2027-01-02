# i18n conventions (wefik.in)

Goal: mark every visible English string in a component for translation WITHOUT
changing what the English site renders (same text, markup, classes, layout).

## The helpers
- Server components (file has no "use client"):
  `import { getT, lhref } from "@/i18n/server";` and inside the component
  function body: `const t = getT();` (never at module scope).
- Client components ("use client"):
  `import { useT } from "@/i18n/client";` then `const { t, href } = useT();`
  Keys used in client components MUST start with `client.`
  (only those reach the browser).
- `t("area.section.name", "Exact current English text")`. The key and the
  English text must both be plain string literals (double quotes) written
  inline in the call, so a script can extract them. Fallback = the exact
  English string shown today (JSX `&apos;` becomes `'` inside the string).
- Variables: `t("home.stats.projects", "{n} projects", { n })`.
- Strings in module-level constants: `import { m } from "@/i18n/t";` and
  write `m("home.builds.websites", "Websites")`; at render use
  `t(x.key, x.en)`. Arrays of objects: replace string fields with m(...)
  or keep English fields and add a key field, whichever is smaller, but the
  English text must appear as a literal inside an m("key","text") call.
- Keys: lowercase area first (home, services, products, agency, contact,
  careers, common), dot-separated, stable and descriptive.
- Internal links in plain `<a href="/...">`: server `href={lhref("/x")}`,
  client `href={href("/x")}`. `TransitionLink` and `More` already localize;
  leave them.

## Translate
Headings, paragraphs, buttons, labels, placeholders, aria-labels, alt
text, eyebrows, form labels and messages, empty states, metadata-like
visible text.

## Never translate (leave as is)
Brand and product names (WEFIK, Wefik, Tillivo, WEFIK HRMS, WeClip ...),
technology names, numbers and figures, prices, URLs, emails, phone
numbers, JSON-LD structured data, CSS classes, client testimonial quotes
and client names (keep the real words), content that comes from the CMS
(Sanity: works, jobs, blog posts).

## Data (services and products)
Wave-1 server components that show service/product text use
`localizedServices()`, `getLocalizedService(slug)`, `localizedProducts()`,
`getLocalizedProduct(slug)` from "@/i18n/content" instead of
SERVICES / getService / PRODUCTS / getProduct. Slugs, links, images, prices
and other facts stay as they are. If a client component imports SERVICES or
PRODUCTS directly to display text, pass the (localized) list down from its
server parent as a prop instead.

## Rules
- Do not change English output, markup, classes, or behaviour.
- Only edit the files assigned to you.
- Keep Prettier formatting (`npx prettier --write <files>`), and run
  `npx eslint <files>` and `npx vitest run` at the end; all must pass.
- Report: files changed, number of strings marked, anything you could not
  mark and why.
