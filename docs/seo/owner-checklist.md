# WEFIK search checklist: the parts that need your accounts

The website side is done in code. These steps need you to sign in somewhere.
Each takes 5 to 15 minutes. Do them in this order.

## 1. Webmaster tools (do this week)

| Engine | Where | What to do | Code goes in Vercel as |
|---|---|---|---|
| Google | search.google.com/search-console | Already verified. Add a **Domain** property for `wefik.in` too (DNS TXT record) so `wefik.in`, `www` and subdomains are all covered. Submit `https://www.wefik.in/sitemap.xml`. | (done) |
| Bing | bing.com/webmasters | "Import from Google Search Console" is fastest. Or choose the meta tag method. Submit the sitemap. Bing also feeds ChatGPT search, Copilot and DuckDuckGo. | `NEXT_PUBLIC_BING_VERIFICATION` |
| Yandex | webmaster.yandex.com | Add site, choose "Meta tag", copy only the `content` value. Submit the sitemap. | `NEXT_PUBLIC_YANDEX_VERIFICATION` |
| Naver | searchadvisor.naver.com | Register site. Only useful if you want Korean users; optional. | tell me the code, I'll add it |
| Baidu | ziyuan.baidu.com | Needs a Chinese phone number. Skip unless you target China. | — |
| Seznam | search.seznam.cz webmaster | Czech search. Optional. | tell me the code |

After adding a Vercel variable, redeploy (Vercel → Deployments → Redeploy).

## 2. Google Business Profile (biggest win for "Kolkata agency" searches)

business.google.com. Use the exact name, address and phone on the site:
WEFIK, 111 A, Dr. G.S. Bose Road, Kolkata, West Bengal 700039, +91 9609653522.
Category "Website designer", add "Internet marketing service" and "Software company".
Add real photos, your hours (Mon–Fri 10:00–19:00), and ask happy clients for reviews.
Reply to every review. Never buy or write reviews yourself.

## 3. The 12 numbers, and where to read each

| # | Metric | Where |
|---|---|---|
| 1 | Total indexed pages | Search Console → Indexing → Pages → "Indexed" (site has 103 in the sitemap) |
| 2 | Pages excluded | Same report → "Not indexed", with the reason for each |
| 3 | Impressions | Search Console → Performance → Search results |
| 4 | Organic clicks | Same report → Clicks |
| 5 | Average position | Same report → Average position |
| 6 | Keywords bringing traffic | Same report → Queries tab, sorted by clicks |
| 7 | Pages losing rankings | Performance → Compare (last 28 days vs previous) → Pages tab, sort by click difference |
| 8 | Broken internal links | Checked 2026-12-28: 0 of 131. Search Console → Pages → "Not found (404)" for new ones |
| 9 | Backlink growth | Search Console → Links → Top linking sites (free); Ahrefs Webmaster Tools is free for verified sites |
| 10 | Core Web Vitals | Search Console → Experience → Core Web Vitals; also pagespeed.web.dev |
| 11 | Organic conversions | GA4 → Reports → Acquisition → Traffic acquisition, filter "Organic Search", look at the `generate_lead` key event |
| 12 | Crawl errors | Search Console → Settings → Crawl stats; Bing → Site Explorer |

Check them once a month. If you give me Search Console access later, I can read them for you.

## 4. Product listings

Copy for each platform is in `listings.md`. List a product only once it is live
and someone outside WEFIK can sign up and use it.

## 5. Articles

Final articles are in `content/blog/` (text + cover) and go to Sanity with `node scripts/blog/publish.mjs`. Earlier drafts had
`[YOU]` marks where only you know the answer (a number, a story, a screenshot).

## 6. Fixes from the external audit (28 Dec 2026)

The site is technically healthy. What holds rankings back is reputation
outside the site. In order:

1. **One identity everywhere.** Use exactly: WEFIK (legal name WEFIK INTERNATIONAL LTD),
   main office 111 A, Dr. G.S. Bose Road, Kolkata 700039, branch Krishnapur, Kestopur,
   Kolkata 700102, +91 9609653522, info@wefik.in, https://www.wefik.in.
   - LinkedIn shows only 700102: add the main office.
   - Sortlist shows a Dhakuria / Ballygunge address: change it to the main office.
   - Pick one founding year and use it on LinkedIn (2019), Crunchbase and Sortlist alike.
2. **Google Business Profile.** None was found. Create or claim it (section 2). This is
   what puts WEFIK in the map results for "web design agency Kolkata".
3. **Real reviews.** Ask 5 past clients (Bollywood Bites, R. Jayabalan, Niva Homoeo,
   ADSOC, StoryFinder) for a Google review, then Sortlist and Clutch. Never buy or write them.
4. **Crunchbase.** Fix the 1 Jan 1970 events and the founding date; add the products.
5. **Clutch.** Create a proper profile (clutch.co), not only the Clutchpilot listing;
   it needs client references to get reviews.
6. **AmbitionBox.** One 1-star employee review was seen in search. Read it and reply
   calmly and factually as the company. Don't ask for removal unless it breaks their rules.
7. **"WEFIK Kolkata" spelling.** Google corrects it to "WEFIT". It stops once more sites
   say "WEFIK, Kolkata" together: the Business Profile, directories and press mentions.
   The site now names its legal name, other names and official profiles in its
   structured data to help.
8. **GitHub.** Pin 3–4 public repos (WEFIK World, a plugin), add a profile README
   linking wefik.in and wefik.world.
9. **Track the same queries monthly:** WEFIK, WEFIK Kolkata, web design agency Kolkata,
   web development company Kolkata, digital marketing agency Kolkata, SEO agency Kolkata,
   WordPress development company Kolkata, Next.js development company Kolkata.
