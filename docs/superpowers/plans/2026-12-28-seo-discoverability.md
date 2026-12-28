# SEO and discoverability Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the audit gaps without touching design, and hand the owner what needs his accounts.
**Architecture:** Metadata, robots rules and generated text routes in the Next.js app; owner docs and article drafts in `docs/seo/`.
**Tech Stack:** Next.js 16 App Router metadata APIs, Vitest.
**Spec:** docs/superpowers/specs/2026-12-28-seo-discoverability-design.md

## Global Constraints
- No visual change: no CSS, layout or animation edits.
- No invented claims, ratings, prices or reviews.
- `/studio`, `/api`, `/portal`, `/login` stay disallowed for every crawler.

## Review Focus
- A named crawler group in robots.txt replaces `*` for that bot: each group must repeat the disallow list (test).
- llms-full.txt must not break when the CMS is unreachable (falls back to code-kept works).
- Image alt must stay `""` where the picture repeats a visible name.

---

### Task 1: Crawler rules (`src/app/robots.js`, `src/lib/crawlers.js`, test `tests/unit/robots.test.js`)
- [ ] Test: every rule disallows `/portal` and `/api`; `GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `Bingbot` are listed.
- [ ] Export `AI_AND_SEARCH_CRAWLERS: string[]`; robots adds one rule with that list, same disallows.

### Task 2: llms-full.txt (`src/app/llms-full.txt/route.js`, `src/lib/llms.js`, test `tests/unit/llms.test.js`)
- [ ] `buildLlmsFull({ products, services, works }): string`; test it names every product and work and has no `undefined`.
- [ ] Route returns `text/plain`, revalidates daily; llms.txt links to it.

### Task 3: Previews and alt text
- [ ] Home page twitter metadata gets `card: "summary_large_image"` and the OG image.
- [ ] ProductCard uses the screenshot's own alt; WorkFolder's centre file uses `${title}: project preview`.

### Task 4: Owner kit (`docs/seo/`)
- [ ] `owner-checklist.md`: webmaster tools steps, env var names, the 12 metrics and where each is read.
- [ ] `listings.md`: copy per platform from real product data.
- [ ] `content-plan.md` and the first article drafts (not published).

### Task 5: Verify and ship
- [ ] `npx vitest run`, `npx next build`, screenshot home before/after (pixel-identical above the fold), push to main, check live robots, llms-full.txt and home meta.
