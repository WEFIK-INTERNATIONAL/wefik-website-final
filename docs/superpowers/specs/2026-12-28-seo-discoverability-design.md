# SEO, indexing and AI discoverability for wefik.in

## Why
WEFIK wants Indian businesses and product users to find it through search engines
and AI assistants (ChatGPT, Gemini, Copilot, Perplexity, Claude). The goal is leads
and real product users, not raw traffic.

## Goals
- Close the technical gaps found in the audit on 2026-12-28.
- Make every product and case study easy for search engines and AI tools to understand.
- Start a content ecosystem built from real WEFIK work, reviewed by the owner before it goes live.
- Give the owner the steps that need his accounts (webmaster tools, listing platforms, metrics).

## Non-goals and anti-goals
- No change to the design, UI, animations or smoothness. Metadata, schema, robots, llms
  and alt text only, plus new content pages that use existing templates.
- No bulk AI articles. Articles go live only after the owner approves each one.
- No made-up claims, numbers, reviews or ratings. No promise of rankings.
- No targeting of "best website builders" (WEFIK is not a website builder).

## Approaches
1. **Chosen:** technical fixes ship now; articles are drafted from real projects
   and product code and sent to the owner, going live only on his yes.
2. A teammate reviews and publishes: rejected, the owner chose to review himself.
3. Technical fixes only: rejected, content is the biggest gap.

## What ships now
- Bing and Yandex verification read from env vars (`NEXT_PUBLIC_BING_VERIFICATION`,
  `NEXT_PUBLIC_YANDEX_VERIFICATION`), rendered only when set.
- robots.txt names the AI search and answer crawlers explicitly as allowed.
- llms-full.txt with products, case studies and contact facts from site data.
- Large X card on every page; descriptive alt text on product and work images.
- Product structured data checked and completed from real product data.
- Owner checklist: webmaster tools, listing copy per platform, how to read the 12 metrics.

## Left to the builder
Exact file layout, which images are decorative (keep `alt=""`) versus meaningful,
and the shape of the owner checklist.
