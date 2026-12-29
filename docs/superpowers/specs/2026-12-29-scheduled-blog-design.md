# Scheduled blog programme: design

Approved by the owner on 29 Dec 2026.

## Intent
A steady flow of researched articles on wefik.in that bring search traffic
and lead readers to WEFIK's services and products. About 100 posts, written
ahead, going live on their own.

## Decisions (owner)
- Two posts a day, at random times that differ every day.
- Every post is relevant to WEFIK: its services, products, industries or work.
- "Innovation idea" stories are clearly labelled concept pieces, never told
  as things that happened.
- Be safe: nothing that search engines would flag.

## Rules (anti-goals)
- No invented facts, clients, quotes, results or statistics. Numbers only with
  a linked source; otherwise none.
- No keyword stuffing, no near-duplicate posts, no swapped-keyword templates.
- Concept pieces carry a visible "Concept" label and a note that the scenario
  is illustrative.
- Images must be WEFIK's own work: generated branded covers and WEFIK product
  screenshots. No third-party photos, so no licensing risk.
- Each post links to 1–3 relevant WEFIK pages, plus outside sources where facts
  are stated. A short, relevant call to action at the end only.

## Approach (my calls)
- Scheduling uses the post's publish time in Sanity. The site shows a post,
  lists it and adds it to the sitemap only once that time has passed, so posts
  go live within about a minute of their time without any job running.
- Articles are Markdown files in content/blog/ with front matter (title, slug,
  category, keyword, excerpt, type, publishAt). A script uploads each cover to
  Cloudinary (master copy, folder wefik/blog), copies it to Sanity for the
  page, and creates the post with its scheduled time.
- Covers are rendered from an HTML template (brand colours, title, category),
  1440×810, by the headless browser already on the machine.
- Times: random between 08:00 and 22:00 IST, the day's two posts at least four
  hours apart, never the same pair of times twice; seeded so re-runs give the
  same schedule.
- Mix of about 100: trends and how-tos for WEFIK's audiences (~40), product
  guides and comparisons (~25), labelled concept pieces (~20), and pieces built
  on real case studies (~15). Written and scheduled in batches.

## Left open
Exact topics per batch, chosen from live search research at writing time.
