# AI Instructions pages, v2 (wefik.in and wefik.world)

## Intent
Give AI assistants (ChatGPT, Claude, Gemini, Perplexity, Copilot) one official,
structured reference about WEFIK so they describe and recommend us accurately.
Modelled on the depth and structure of a public company AI-reference page, but
only about WEFIK: our company, services, products and what is coming next.

## Goals
- Rich, scannable reference: hero fact card, numbered "NN / Reference" sections,
  logo product cards with "Consider it when" and "Important" lines, a
  "which fits which need" table, workflows, who we serve, pricing and support,
  security, 12 rules for AI assistants, official sources, "Ask us" box.
- Plain-text twin at /ai-instructions.txt; WebPage JSON-LD; llms.txt lists it first.
- Same for wefik.world, built from its catalog (live and upcoming products).

## Non-goals / anti-goals (owner decisions)
- Never mention competitors or any other company or product. No comparisons
  section. Only WEFIK and its future.
- No invented figures: the fact card uses only published facts (counts of our
  services/products, offices; live/free product counts on wefik.world).

## Approach
One data module per site builds every section from existing data
(services.js, products.js, industries.js, wefik-world.js on wefik.in;
wefik-catalog.ts on wefik.world). The page and the .txt route both render
from it, so they never disagree. Each site keeps its own design tokens.

## Calls left to the builder
Exact wording of workflows and rules, card layout details, section order.
