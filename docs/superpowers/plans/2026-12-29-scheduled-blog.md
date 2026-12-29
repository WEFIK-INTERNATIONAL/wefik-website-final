# Scheduled Blog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Posts written ahead go live on wefik.in by themselves, two a day at random times.
**Architecture:** Sanity `publishedAt` is the go-live time; site queries hide future posts. A script schedules Markdown articles, uploading covers to Cloudinary (master) and Sanity (display).
**Tech Stack:** Next.js 16, Sanity HTTP API, Cloudinary upload API, Playwright for covers, vitest.
**Spec:** docs/superpowers/specs/2026-12-29-scheduled-blog-design.md

## Global Constraints
- Two posts a day; times random 08:00–22:00 IST; at least 4 h apart; seeded.
- No invented facts or statistics; concept pieces labelled "Concept".
- Images are WEFIK's own (generated covers, product screenshots).

## Review Focus
- A post scheduled for later must not appear anywhere (list, page, sitemap, static params) before its time.
- Re-running the scheduler must not move already-scheduled posts or duplicate them.
- A post with no publishedAt must stay hidden (not treated as published).

### Task 1: Hide future posts on the site
**Files:** Modify `src/sanity/lib/queries.js`; Test `tests/unit/blog-schedule.test.js`
- [ ] Export `PUBLISHED = 'defined(publishedAt) && publishedAt <= now()'` and add it to `getAllBlogs` and `getBlogBySlug`.
- [ ] Test: both GROQ strings contain the filter.

### Task 2: Schedule generator
**Files:** Create `scripts/blog/schedule.mjs` with `planSlots({ start: Date, count: number, seed: string }) => string[]` (ISO times); Test `tests/unit/blog-schedule.test.js`
- [ ] Tests: 2 per IST day; within 08:00–22:00 IST; ≥4 h apart; same seed ⇒ same output; no two days share both times.

### Task 3: Publisher supports schedule, Cloudinary master, concept label
**Files:** Modify `scripts/blog/publish.mjs`, `scripts/blog/markdown.mjs`
- [ ] Front matter `publishAt` used as `publishedAt` (kept when the post exists).
- [ ] Cover uploaded to Cloudinary `wefik/blog/<slug>` then to Sanity.
- [ ] `type: concept` prepends a labelled note block.

### Task 4: Cover generator
**Files:** Create `scripts/blog/covers.mjs` (`node scripts/blog/covers.mjs [slug...]`): renders 1440×810 JPEG per article from title, category and type.

### Task 5: Articles in batches
- [ ] Research topics; write Markdown in `content/blog/`; assign slots; generate covers; publish; verify future posts hidden and due posts live.
