# Content plan

Rule: every article comes from real WEFIK work or a real product, and you
approve it before it goes live. Two articles a month, done well, beat twenty
thin ones.

## Agency (for "web design agency Kolkata", "digital marketing agency Kolkata", "Indian startup website")
These already have service pages (/expertise, /seo). Articles support them:
1. **Case story: redesigning Bollywood Bites, a Los Angeles restaurant** (draft 01)
2. How much does a website cost in India in 2027? (needs your real price ranges)
3. Website checklist for Indian startups before launch (from your audit page)
4. WordPress or a custom Next.js site: which fits a small business? (from your client work)
5. Case story: Salankara.store, WEFIK's first client `[YOU: what was built]`

## WeClip cluster
Product page exists. Then:
1. **How to turn long videos into short clips** (draft 02)
2. How to make YouTube Shorts from a podcast
3. WeClip vs editing clips by hand: time per video `[YOU: real timings]`
4. Help pages: getting started, exporting, FAQs (on weclip.wefik.in)

## Tillivo cluster
1. Billing software for small retail shops in India: what to look for
2. Paper bills to Tillivo: setting up a shop in a day `[YOU: a real shop's story]`

## Site Checkup / Mimic Manager cluster
1. WordPress security checklist (what Site Checkup checks)
2. Managing WordPress files without FTP

## Other search surfaces
- **Images:** real screenshots with descriptive file names and alt text (done for products and case studies).
- **YouTube:** a 60–90 second demo per product, title "<Product>: <what it does>", description linking the product page. Then I add a video page with VideoObject data.
- **Pinterest, Google Discover, News:** not worth it yet; Discover follows once articles get regular readers.

## Industry, solution and location pages (added 28 Dec 2026)

Live: 10 industries (/industries), 7 solutions (/solutions), UK and US country pages plus a worldwide page (/locations). Data is in `src/lib/landing/`. `tests/unit/landing-pages.test.js` fails the build if a page copies sentences from another page, links to something that doesn't exist, or has no real proof.

Next, only when there is something real to add:
- A new country page only after real delivered work there, with at least two case studies.
- City pages (for example "restaurant website Kolkata") only with real local clients or a local office. Pages that only swap the city name are not allowed.
- Other languages (Hindi, Bengali) only once a native speaker has reviewed the text. No machine translation published without that review.
- Add each new case study's slug to the matching industry or solution page.
