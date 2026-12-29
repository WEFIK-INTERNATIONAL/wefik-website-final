# Portal activity log and visual refresh: design

Owner request (30 Dec 2026): cleaner, less green portal with modern icons and
logos; a free, open-source activity log recording what, when, who and why,
with role- and permission-controlled viewing. Admin activity hidden unless
explicitly authorised.

## Activity log (my calls)
- Built into the portal's own open-source stack (PostgreSQL on Supabase), not
  a third-party service: data stays in WEFIK's database.
- Table public.activity_log, append-only: no updates or deletes (trigger
  refuses them, even for the server), and each row carries a SHA-256 hash of
  itself plus the previous row's hash, so any tampering is detectable.
- Every row: when (occurred_at), who (actor id, name, email, role at the
  time), what (action code, category, plain-language summary, target type,
  id and label), why (reason text and whether a person typed it or the
  system supplied it), outcome (success, denied, failed), details (before
  and after values), IP, user agent, request id.
- Recorded: sign-in success and failure, sign-out, password changes, account
  creation, role changes, suspensions, password resets, permission and
  access grants, app changes, careers status/notes and resume opens, lead
  sheet edits and outreach, page views of sensitive areas (leads,
  prospects, careers, people, activity), and every viewing of the activity
  log itself.
- Why: sensitive actions require a typed reason (role change, suspend or
  reactivate, password reset, permission or access grant, opening a resume,
  Do Not Contact, opening someone else's activity). Routine edits offer an
  optional reason. Automatic events get a system reason.
- Staff are told on the portal home and sign-in page that portal activity is
  recorded (transparency; India's DPDP rules).

## Who can see whose activity
- Everyone can see their own activity.
- Super admin (info@wefik.in): everything, at full detail.
- Admins: all non-admin staff by default, full detail. Never other admins or
  the super admin unless the super admin grants it.
- Everyone else (HR, managers, employees, interns): nobody else's activity
  unless granted.
- Grants: viewer + scope (a role, or one person) + level + optional expiry +
  reason. Levels: summary (what and when), standard (+ target and why), full
  (+ before/after details, IP, device).
- Admins may grant access to non-admin scopes only; only the super admin can
  grant access to admins' or the super admin's activity. Nobody grants to
  themselves. All grant changes are logged.
- Reads happen only on the server after these checks; the table has no
  browser read access at all.

## Visual refresh (my calls)
- Green is kept for brand and primary actions only. Tiles get distinct soft
  colour tints per area, icons in a neutral duotone style.
- Icon pack: Phosphor Icons (MIT licence), duotone weight.
- A consistent portal shell: top bar with the WEFIK logo, navigation to the
  areas the person can use, and the account menu; product logos on tiles
  where a WEFIK product matches.
