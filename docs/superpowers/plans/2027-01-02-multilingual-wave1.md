# Multilingual wave 1 Implementation Plan

> For agentic workers: executed natively (inline) by the session; subagents
> write each language's copy in parallel from the English catalog.

**Goal:** wefik.in shell, home, services, products, about, contact and
careers in bn, zh, hi, ar, es, written natively, with a switcher, a
location suggestion, hreflang and sitemap entries.

**Architecture:** English text stays inline as the fallback of
`t(key, "English")`; `src/i18n/` holds locale config, dictionaries per
locale (JSON, keyed), and content overrides for data files (services,
products) merged by slug. Translated routes live under
`src/app/(site)/[lang]/` and reuse the English page components with a
`lang` prop. Client components read strings from a small `LangProvider`.

**Spec:** docs/superpowers/specs/2027-01-02-multilingual-design.md

## Global constraints
- English pages render byte-for-byte the same text as today.
- No automatic redirects; suggestion only; no tracking.
- Only the current language's strings reach the browser.
- Arabic pages are dir="rtl".
- Facts, prices, numbers, product names and legal terms never change.

## Review focus
1. An untranslated key falls back to English, never shows a raw key.
2. /ar pages mirror correctly (nav, cards, arrows) and stay readable.
3. Switching language keeps the same page; unknown /xx/ paths 404.
4. Internal links on /bn pages stay in /bn.
5. hreflang on every translated page points to all six versions + x-default.

## Tasks
1. i18n core: locales, `t`, dictionaries loader, LangProvider, localized
   `href()`; tests for fallback, href and locale detection.
2. Routing: `[lang]` layout (dir, lang, fonts, provider) and mirrored
   wave-1 pages; metadata with hreflang; sitemap entries.
3. Shell: Navbar + Footer strings and language switcher; suggestion card
   (country header -> language, localStorage dismiss).
4. Extract wave-1 strings (script builds `en` catalog from `t()` calls).
5. Native copy for bn, zh, hi, ar, es (parallel writers), then review.
6. Build, screenshots (each language, light/dark, mobile, RTL), deploy,
   verify live.
