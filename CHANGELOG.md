# Changelog

## 2026-12-31 — Course certificates from WEFIK Learning

- A course finished in the LMS gets a number such as `WFK-CRS-26-00001` in the
  document register by itself, and can be checked at wefik.in/verify. When HR
  withdraws a certificate, its number is cancelled here too.
- No shared password: the site believes only what lms.wefik.in confirms.
- `app_secrets` keeps the key to the LMS's encrypted course library. Needs the
  migration `supabase/migrations/20261231090000_learning.sql`.

## 2026-12-30 — Forgot password for everyone in the portal

- **Sign-in → Forgot your password?** emails any active account a one-time
  link, valid for an hour, from info@wefik.in through Resend. At most three
  emails per account every 15 minutes. The page gives the same answer whether
  or not the account exists.
- Saving the new password signs the account out everywhere. Requests, failed
  sends and resets are in the activity log.
- Replaces the old link that worked only for info@wefik.in.
- Needs `RESEND_API_KEY` (already used by the contact forms) and wefik.in as a
  verified domain in Resend.

## 2026-12-30 — Document register and public verification

- **Portal → Documents**: creates one unique number (`WFK-INT-26-00042`), a
  security code and a QR code for every offer letter, certificate, quotation,
  invoice and so on. Search, export, cancel with a reason, import old numbers,
  add document types. Saved documents can't be edited, deleted or reused.
- **wefik.in/verify**: anyone can check a document. The name shows only with
  the right code; checks are limited to 10 a minute per visitor.
- **People page**: access given to one person is now kept per permission, so
  Lead Sheet and Documents access don't affect each other.
- Needs the migration `supabase/migrations/20261230200000_documents.sql`.

## 2026-12-23 — Name rules reworded

The "Using the WEFIK name" note said Wefik was correct and then appeared to
list it under Never, because "Wefik Inc." sat in the same sentence. The
problem with "Wefik Inc." is the Inc., not the word Wefik, so the two points
are now separate rules and no correct spelling appears in a don't:

- Do: write WEFIK or Wefik, whichever suits the copy; the wordmark artwork is
  lowercase wefik.
- Don't: break the word up — no hyphen, no capital in the middle, so We-Fik
  and WeFik are the ones to avoid.
- Don't: add Inc. or Corp. The company is WEFIK INTERNATIONAL LTD.

Changed on the library page, in `lib/brand.js`, in `llms.txt` and in the kit
README, and the ZIP was rebuilt. The section intro no longer counts the rules,
which had gone stale. `tests/unit/brand.test.js` now fails if a correct
spelling turns up in the don'ts again.

## 2026-12-23 — About page: platforms, brand block, founder name

Follow-up to the asset library, all on `/agency` unless noted.

- **Founder's name corrected** to Sk. Sahinur Islam, in the team list, the
  about-page keywords, `lib/seo.js` (which feeds the Organization schema on
  every page) and `llms.txt`. The old spelling is gone from the repository.
- **Name-usage rule widened.** WEFIK and Wefik are both correct now; the
  wordmark artwork stays lowercase. We-Fik, WeFik with a capital F and
  Wefik Inc. are still wrong, and that is now its own "don't". Updated on the
  library page, in `lib/brand.js`, in `llms.txt` and in the kit's README, and
  the ZIP was rebuilt.
- **Platforms we work with** — a static grid of twelve platforms in three
  groups: advertising and measurement, commerce and content, and hosting,
  data and reviews. Marks come from `simple-icons`, which the site already
  uses; Trustindex has no mark there, so it shows as a wordmark.
- **Brand and press block** linking to the asset library, with the stacked
  logo on a lime-to-olive card.

A note on the heading. Google Partner and Meta Business Partner are programs
that issue their own badge artwork, and a partnership may only be claimed with
the badge the program gives you. So the section says "Platforms we work with",
which is accurate either way, and carries the trademark line. `lib/partners.js`
has a `badge` field ready for the day we hold an official badge — drop in the
artwork they supply rather than re-lettering it.

### Being found

- The about page's `AboutPage` schema gains `significantLink` and `hasPart`
  pointing at the asset library, and `mainEntity` naming the founder and the
  twelve platforms.
- A Platforms section in `llms.txt`.
- Every platform is real text on the page, not an image, so the list is
  indexable.

`tests/unit/partners.test.js` checks the data and fails if the copy starts
claiming a certification or partnership we have not been issued.

Lighthouse desktop, local production build: `/agency` 98 performance,
100 accessibility, 100 SEO, CLS 0.

## 2026-12-23 — Brand & Asset Library

A public press and partner page at `/legal/brand-assets`, listed in the footer's
Legal column and in the legal sidebar, so anyone who needs the WEFIK logo can
take the right file without asking us or screenshotting the site.

### The page

- Every logo in one grid: horizontal and stacked lock-ups, the mark on its own
  (full colour, white, black, lime and the 3D glass render), the wordmark, and
  ready-made banners at 1200×630, 1500×500, 1080×1080 and 512×512.
- One click per action: download SVG/PNG/WebP/ICO, copy the SVG source, copy the
  absolute file address, copy a colour as hex, RGB, HSL or CMYK, or copy the CSS
  font rule. One "Copied" state at a time, announced to screen readers.
- Colours, typography, and a do / don't list with the name-usage and permission
  terms. Previews sit on the background each file is made for: a checkerboard
  for transparent files, a dark panel for the light artwork.
- The whole kit as a single ZIP (`/brand/wefik-brand-kit.zip`, 1.7 MB) with a
  README that repeats the colours and the rules offline.

### The files

Generated from the site's own source, not redrawn: the lock-ups use the exact
path data from `components/studio/Mark.jsx`, and the wordmark is PP Neue
Montreal Medium converted to outlines at the site's −0.025em tracking, so it
renders without the licensed font. Banners are composed from the live theme
tokens. All of it lives in `public/brand/`.

### Being found

The point of the page is that a search for "wefik logo" lands here rather than
on a stray screenshot.

- `ImageObject` structured data for all 16 assets, each with `license` and
  `acquireLicensePage` pointing at this page — the markup Google Images uses to
  show licence details beside a picture — inside a `CollectionPage` →
  `ImageGallery` graph with a breadcrumb and the Organization logo restated.
- 26 brand files listed as `<image:loc>` entries on the page's sitemap URL.
- Descriptive filenames, real `alt` text on every preview, SVGs served as plain
  `<img>` so they are indexed at the address they are served from.
- Permanent redirects from `/brand`, `/brand-assets`, `/brand-kit`, `/press`,
  `/press-kit`, `/media-kit`, `/logo`, `/logos` and `/assets`.
- A Brand Assets section in `llms.txt`, and links from the imprint and socials
  pages.

### Also

- `LegalBase` takes `wide`, `eyebrow`, `intro` and `actions`; the other legal
  pages are unchanged.
- `src/lib/brand.js` is the single source for the page, its structured data and
  the sitemap. `tests/unit/brand.test.js` fails if an asset it offers is not on
  disk, so a broken download cannot ship.
- Long cache headers for `/brand/*`.

## 2026-12-10 — PageSpeed performance pass

Goal: improve Lighthouse/PageSpeed results without removing or redesigning
anything. Every section, animation, effect, integration (GSAP, Lenis, Sanity,
cal.com, GTM, GA4), page and line of copy is still there.

### Lab scores (home page, local production build, median of 3 runs)

Measured with Lighthouse 13.8 against `next start`. Google Tag Manager,
cdn.sanity.io and app.cal.com cannot be reached from the test machine, so
absolute numbers differ from PageSpeed Insights on wefik.in. Use them to compare
before and after, then confirm on PageSpeed Insights.

|                         | Before  | After   |
| ----------------------- | ------- | ------- |
| **Desktop** Performance | 99      | 100     |
| Desktop Accessibility   | 93      | 100     |
| Desktop Best Practices  | 96      | 96 \*   |
| Desktop SEO             | 100     | 100     |
| Desktop LCP             | 371 ms  | 374 ms  |
| Desktop TBT             | 65 ms   | 4 ms    |
| Desktop Speed Index     | 1389 ms | 901 ms  |
| Desktop CLS             | 0.010   | 0.009   |
| **Mobile** Performance  | 73      | 85      |
| Mobile Accessibility    | 93      | 100     |
| Mobile LCP              | 1364 ms | 1363 ms |
| Mobile TBT              | 1204 ms | 540 ms  |
| Mobile Speed Index      | 4497 ms | 3153 ms |
| Mobile CLS              | 0.010   | 0.013   |

\* The remaining Best Practices items are caused by the test machine: blocked
third-party requests show up as console errors, and the three.js chunk has no
source map. The one real console error on the live site, the unknown
`interest-cohort` Permissions-Policy feature, is fixed.

### Chunk map (PageSpeed report → source)

| Chunk                                             | What it is                                                                    |
| ------------------------------------------------- | ----------------------------------------------------------------------------- |
| `13a1b64a71efc4b0.js`                             | React DOM. Hydration, and the "Minified React error #418"                     |
| `d67e56562c4eca70.js`                             | GSAP + ScrollTrigger and the site's animation code (gsap ticker drives Lenis) |
| `8575b14b0255bc47.js` (now `101df91e45b07f25.js`) | three.js + React Three Fiber: the hero glass bubble (`GlassBlob.jsx`)         |
| `bacd3f4fff282bd9.js`                             | Next.js polyfills                                                             |

### Changes, by issue

1. **Hero bubble (WebGL) kept the main thread busy.**
   - **Cause:** the three.js scene started rendering on every frame from first load, including underneath the 4-second preloader. On machines without a GPU (software WebGL) each frame is very expensive.
   - **Fix:** the bubble mounts after the page `load` event plus an idle callback. It renders no frames while the preloader covers it or while it is off screen. Machines running software WebGL get the existing lighter mesh.
   - **Files:** `GlassBlob.jsx`, `HeroSection.jsx`.
   - **Effect:** the largest contributor to mobile TBT. With the bubble alone removed in a test build, mobile TBT was 347 ms; with this change the bubble stays and TBT is 540 ms.

2. **Hero text was invisible until JavaScript ran (LCP).**
   - **Cause:** headline, subtitle and CTA were `opacity-0` in the HTML, so the browser could not paint the LCP element until hydration.
   - **Fix:** the text is visible in the server HTML. It is hidden only when the preloader is going to play its intro (first visit to `/`) and in that case the original GSAP timeline runs unchanged.
   - **Also fixed, pre-existing glitches:**
     - after the preloader wipe, the headline showed, snapped back and animated again;
     - the 4 s failsafe revealed the paragraph and CTA before their turn.
   - A `<noscript>` style shows animated content in its final state.
   - **Files:** `HeroSection.jsx`, `globals.css`, `layout.js`.

3. **One large hydration task.** Every home section after the hero is wrapped in its own `<Suspense>` boundary, so React hydrates them in smaller pieces. Markup and order are unchanged. **File:** `app/(site)/page.js`.

4. **Animations running off screen.**
   - The hero meteors and the scroll-hint dot loop pause while the hero is off screen (`IntersectionObserver`), the same pattern already used by TechTicker, Testimonials and the CTA.
   - **Files:** `GridBackground.jsx`, `HeroSection.jsx`.

5. **GTM + gtag competed with first load.**
   - Both still load. `dataLayer`/`gtag` are defined immediately, so no event is lost.
   - The two scripts are injected on the first interaction (pointer, key, scroll or touch) or when the browser is idle after load, whichever comes first.
   - **File:** `Analytics.jsx`.

6. **Accessibility (score 93 → 100).**
   - Manifesto dim opacity raised (see the visual tweaks list below). File: `Introduction.jsx`.
   - New `--color-text-label` token for the "Service 0X" labels (4.5:1). Files: `globals.css`, `Expertise.jsx`.
   - The testimonial author name was an `<h4>` directly under an `<h2>`. It is now a `<div>` with the same font, weight and size. File: `Testimonials.jsx`.
   - Every page has one `<main id="main">`: added to the home page, blog, career and work detail pages, and an `id` given to the pages that already had a `<main>`.
   - New "Skip to content" link, invisible until focused with the keyboard. File: `app/(site)/layout.js`.

7. **Fonts.**
   - Every font is converted to WOFF2. The conversion is lossless: all glyphs, ₹ and OpenType features are kept. Total weight is 40–60% smaller per file. Big Shoulders: 311 KB → 122 KB.
   - Folder: `src/app/fonts/`; config: `fonts.js`.

8. **cal.com loaded on every page.**
   - The booking button sits in the navbar, so `embed.js` loaded everywhere on mount. It now loads on the first hover, focus or touch of a "Book a call" button.
   - If someone clicks before it has loaded, the modal opens through the cal API. If the embed is blocked, the booking page opens in a new tab.
   - Tested: exactly one modal per click, and no cal.com request before interaction.
   - `preconnect` to `app.cal.com` added.
   - **Files:** `BookACall.jsx`, `layout.js`.

9. **Headers.**
   - Added `Cross-Origin-Opener-Policy: same-origin-allow-popups`, which keeps Firebase popup sign-in working.
   - Added a broad `Content-Security-Policy-Report-Only`, which never blocks anything.
   - Removed `interest-cohort` from Permissions-Policy because Chrome logs it as an error.
   - HSTS, nosniff, Referrer-Policy and X-Frame-Options were already present.
   - **File:** `next.config.mjs`.

10. **browserslist** set to `chrome 111, edge 111, firefox 111, safari 16.4`. **File:** `package.json`.

11. **Web Vitals to GA4.**
    - Real-user LCP, INP, CLS, FCP and TTFB are sent as `web_vitals` events with `metric_name`, `metric_value` and `metric_rating`.
    - **File:** `WebVitals.jsx`.

12. **Forced reflows:** the audit now lists none, down from 91 ms + 47 ms. This came from the changes above; no separate change was needed.

### Visual tweaks (the only intended visible changes)

- **Manifesto (home, "Culture-driven…")**: the not-yet-revealed words start at opacity **0.47** in the light theme and **0.34** in dark, up from 0.25. These are the lowest values that give 3:1 contrast. As you scroll they still fade to 1.
- **"Service 0X" labels (Expertise cards)**:
  - Neutral cards: was `text-muted` at 60% opacity, now the `--color-text-label` token.
  - Light theme: `#5e6e47`, which is 4.67:1 on the page and 5.30:1 on the cards.
  - Dark theme: `#7e8085`, close to the previous look, which already passed.
  - Bright (vibrant) cards are unchanged.

Screenshot comparison against the original build: the home page and 17 other pages at 1440 px and 390 px, home also at 1024 px and 768 px in both themes. Apart from the two tweaks above, the only differences are animations caught at a different moment: bubble shape, marquees, rotating badge and meteors. The final hero frame is the same.

### Not done, and why

- **Merging GA4 into GTM** (loading gtag only through GTM): needs access to the GTM container to confirm a GA4 config tag exists there. Without it, events could be lost. Both still load, now deferred.
- **`experimental.inlineCss`:** tried. It made the HTML parse task heavier, and mobile TBT rose from about 450 ms to about 900 ms. Left off.
- **Preloading at most 2 fonts:** Neue Montreal (6 weights) stays preloaded. Without the preload, the hero paragraph reflows when the font arrives: mobile CLS was 0.07, even with a metric-matched fallback. CLS < 0.05 was treated as the more important target. The preloaded files are smaller now.
- **Font subsetting:** a Latin + ₹ subset of Big Shoulders saved only 16 KB, because the font is almost all Latin already. It is not worth the risk of missing glyphs in CMS content.
- **`optimizePackageImports`:** `lucide-react` and `date-fns` are already on Next.js's built-in list, so there was nothing to add.
- **Enforced CSP / Trusted Types:** report-only by request.
- **Source maps:** optional. Not enabled, so source code isn't published.
- **React error #418:** could not be reproduced locally (dev or production build). The likely live-only cause is a script, such as GTM, changing the DOM before hydration. GTM now loads after hydration, which should remove it; check the console on wefik.in after deploy.
- **"Non-composited animations":** the remaining entries are CSS colour and visibility transitions (`transition-all` / `transition-colors` on cards and buttons), not motion. Making them composited would change how those hover and theme effects look.
- **Manifesto screen-reader copy:** no extra hidden copy was added. The words are inline spans that already read as one sentence, and hiding them with `aria-hidden` would hide focusable links.
- **Mobile Performance:** 85 in the lab, target ≥ 75. Desktop: 100.
