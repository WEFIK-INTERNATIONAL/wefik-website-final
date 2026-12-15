# Reconstruction plan: Atlas layout and motion, Wefik brand

Reference: https://atlasuiuxdesign.com/en/ (inspected 2026-12-14 at 1440, 834 and 390 px).

## What the reference contains

| Page | Notes |
|---|---|
| Home | splash, pill nav, hero with image arc, client marquee, work "folders", service rows, scroll-drawn process path, founder ID card, testimonial stage, word-by-word manifesto, care cards, FAQ folders, studio lock-up, CTA card, curved image strip, footer with dot-matrix wordmark |
| Services + 8 service pages | hero, rows / cards, included list, steps, FAQ |
| About, Contact | hero, story, values, timeline / option cards, form |
| Work | only a "Coming soon" overlay; no case studies |
| Insights + 2 articles, Privacy, Terms | list, article with TOC, legal |

Tokens: paper `#f9f9f9`, ink `#1c1c1c`, muted `#5e5e5e`, line `#e1e3e1`; content width 1200 px inside 40 px gutters; H1 96 px, H2 56 px, lead 18/28 at 1440.

## Mapping to Wefik (URLs unchanged)

| Atlas | Wefik |
|---|---|
| Work | `/works` |
| Services | `/expertise`, `/expertise/[slug]` |
| About | `/agency` |
| Contact | `/contact` |
| Insights | `/blogs` |
| Privacy / Terms | `/legal/*` |

Wefik-only features stay: Products, Careers, SEO pages, website audit, socials, portal, studio, chatbot, booking, theme switcher, analytics.

## Decisions

- Atlas layout, spacing and motion; **Wefik** logo, lime `#a3e635`, olive accent and PP Neue Montreal.
- No Atlas copy, logo, images or video is used. The walking-figure video and founder portrait have no Wefik equivalent yet.
- Copy comes from the existing repository.
- No new dependencies. GSAP + ScrollTrigger + Lenis already installed; no new Three.js.

## Build order

1. Tokens and global type (re-skins every page at once).
2. Navbar, footer/closer, splash.
3. Home, section by section.
4. Works, expertise, service page, agency, contact.
5. Verify: build, lint, tests, screenshots at three widths, interaction checks.
