# AmbitionBox on wefik.in

## Intent
Show WEFIK's AmbitionBox company profile and live employee rating where
clients and job seekers look for trust: home page, Careers, About, footer,
Socials, and the company structured data.

## Decisions (owner)
- Use AmbitionBox's official live ratings badge
  (employer.ambitionbox.com/api/next/badge/2255794?badge-type=ratings-detailed),
  linked to the profile URL with its utm tags kept. No hand-typed rating.

## Approach
- One client component `AmbitionBadge`: the official badge on a white tile
  (readable in both themes); if the image fails, a styled text link instead.
- Home: slim trust strip after testimonials. Careers: card near the top.
  About: next to the team. Footer Connect + Socials page: profile link.
  Structured data: profile URL added to SEO.profiles (sameAs).

## Notes
AmbitionBox blocks this build environment, so the badge was not previewable
here; the fallback covers any load failure.
