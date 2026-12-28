# WEFIK Workspace — plan

Status: Phase 1 (login gateway) is live at portal.wefik.in. Phases 2 to 4 are planned.

## The idea

One private sign-in for everyone who works with WEFIK, at
**portal.wefik.in**:

- **Employees** (super admin, admins, managers, HR, interns, developers) see
  the internal tools and a live, animated view of every project.
- **Clients** see their own project only, tracked step by step like a food
  delivery order, with an animated progress line.

wefik.in itself only gets one small **Login** link that opens the portal.
Nothing else on the public site changes, and it stays as fast as it is now.

It is built in four steps:

1. **Login gateway**: secure sign-in, accounts managed by the super admin, and
   a launcher with a tile for each internal app.
2. **Project tracker**: projects, people and progress, shown as animated
   boards and charts.
3. **Quotations and invoices**: for employees with permission.
4. **Client tracking**: clients sign in to the same portal, follow their
   project live and raise tickets.

## Decisions taken

| Question | Decision |
| --- | --- |
| Who can sign in | WEFIK employees on `@wefik.in` addresses, and invited clients. No public sign-up. |
| Emails | Employee `@wefik.in` addresses have **no inbox**, so the system never emails employees: no sign-up links, no reset links. |
| Password resets | Only the **super admin, info@wefik.in** (the one address with an inbox), can reset anyone's password: admins, managers, HR, interns, employees and clients. |
| Where it lives | **portal.wefik.in**, one address for staff and clients. |
| Search engines | Nothing in the portal is indexed. |

## Why portal.wefik.in (and not admin.wefik.in or a page on wefik.in)

- **The public site stays light.** None of the portal's code, charts or
  animation libraries load for wefik.in visitors.
- **One easy address.** Staff and clients both go to portal.wefik.in.
  "admin" would confuse clients, who are not admins.
- **Cleaner security.** Login cookies belong only to the portal address and
  are never sent with public site traffic. Rate limits, blocking and noindex
  rules apply to the whole subdomain at once.
- **No second project to run.** It is served by the same Vercel project and
  codebase as wefik.in. The site checks which address was requested and shows
  the portal for portal.wefik.in. The `/login` and `/portal` pages that
  already exist move under it.

One-time setup the owner does: add `portal.wefik.in` as a domain in the Vercel
project, and add the DNS record Vercel shows (a CNAME).

## Accounts and passwords (no email to employees)

- The super admin creates every account in the portal: name, `@wefik.in`
  address, role, and a **temporary password**. The account is marked as
  confirmed when it is created, so no confirmation email is needed.
- The super admin hands over the temporary password in person or on WhatsApp.
  On first sign-in the person **must set their own password**.
- **Forgot password:** the person asks the super admin. The super admin sets
  a new temporary password from the portal, and the person changes it at next
  sign-in. The sign-in page says: "Forgot your password? Ask the WEFIK admin."
- Anyone signed in can change their own password (they must type the current
  one).
- If the **super admin** forgets their password, the normal Supabase reset
  email goes to info@wefik.in, the only account allowed to use it.
- Self sign-up and Supabase's built-in reset emails are switched off for
  everyone else, so the portal never tries to email a `@wefik.in` address.
- Two-factor sign-in (authenticator app) is required for the super admin and
  admins.

Every account action (created, role changed, password reset, disabled) goes
into the audit log, with who did it and when.

## Security

| Threat | Protection |
| --- | --- |
| Password guessing (brute force) | 5 failed tries per account or IP in 15 minutes, then a cooldown that grows with each round; a CAPTCHA (Cloudflare Turnstile, free) after repeated failures |
| Too many requests | Rate limits on sign-in and every portal API route |
| SQL injection | No hand-built SQL from user input: Supabase queries are parameterised, and database row-level security (RLS) limits every user to the rows they may see |
| Weak or stolen passwords | Minimum length and a check against known leaked passwords; passwords stored only hashed (by Supabase); two-factor for admins |
| Session theft | Secure, httpOnly, SameSite cookies scoped to portal.wefik.in; sessions expire; the super admin can sign anyone out everywhere |
| Account guessing | The same "email or password is wrong" message for every failure |
| Clients seeing others' data | RLS: a client's account can only read its own projects, even by changing a URL |
| Search engines | `noindex` header on every portal response, and a robots.txt on portal.wefik.in that disallows everything |
| Accountability | Audit log of sign-ins, failed attempts and account changes |

## Phase 1 — Login gateway

- The **Login** link on wefik.in (footer, and in the top menu) goes to
  portal.wefik.in.
- Sign-in page: email, password, "Forgot your password? Ask the WEFIK admin."
- After sign-in, a launcher with a tile for each app the person's role
  allows: WEFIK HRMS, Leads, and the other WEFIK apps. Each app keeps its own
  login for now, and the tile opens it.
- Super admin screens: create account, set role, reset password, disable
  account, sign out everywhere, and the audit log.

## Phase 2 — Project tracker (employees)

Each project records the client, service, dates, **coordinator**,
**manager**, developers and other team members, a stage, milestones, updates
and file links.

Animated views:

- **Project board**: a card for every project moving through its stages.
  Each card has a progress ring that fills as milestones are completed.
- **Who's on what**: each developer or designer with the projects they are
  on, and their workload as bars.
- **Manager overview**: on track vs. late, upcoming deadlines, and recently
  finished milestones.
- **My work**: each employee's own projects and tasks.

Progress is worked out from completed milestones, not typed in by hand, so it
is always honest.

## Phase 3 — Quotations and invoices (permission-based)

- Only people given the "quotes" or "invoices" permission can create them.
- Quote → client accepts → invoice → paid → project, so nothing is typed
  twice.
- Numbering, GST fields, PDF download, and status: draft, sent, accepted or
  paid.
- Check the `WEFIK-INTERNATIONAL/webill` repo first: it may already do this
  and could be reused.

## Phase 4 — Client tracking (same portal)

- Clients sign in at the same portal.wefik.in. Their account is created by
  the super admin or an admin, and only the super admin resets passwords.
- **Live order-style tracker**: their project as a line of stages, for
  example Brief received → Design → Development → Testing → Launch → Support.
  An animated marker moves along the line, with the current stage
  highlighted and a percentage.
- They see their coordinator and manager (name and photo), the latest
  updates, milestones with dates, and their invoices.
- **Tickets**: ask a question, request a change or report a problem, then
  follow the replies. The project team is alerted through the existing
  WhatsApp and Telegram bots.

## Roles

| Role | Launcher | Projects | Quotes and invoices | Tickets | Accounts |
| --- | --- | --- | --- | --- | --- |
| Super admin (info@wefik.in) | All apps | All | Create and approve | All | Create, set roles, **reset any password** |
| Admin | All apps | All | Create and approve | All | Create staff and clients; no password resets |
| Manager | Assigned apps | Their team's | Create | Their projects | — |
| HR | HRMS and assigned apps | Read-only | — | — | — |
| Employee / intern | Assigned apps | Assigned to them | If granted | Their projects | — |
| Client | — | Their own, read-only | Their own invoices | Raise and reply | — |

## What already exists in the code (reused)

- `/login` and `/portal` pages, turned on by `NEXT_PUBLIC_PORTAL_ENABLED`.
- Sign-in through Supabase Auth, the Supabase project that already stores
  website leads.
- Roles and permissions (`src/lib/auth/rbac.js`): super admin, admin,
  manager, employee, viewer. HR and client roles get added.
- An admin screen to invite staff and set roles, and an audit log.
- Rate-limit helpers (`src/lib/ratelimit.js`) with tests.

## Data (Supabase tables, sketch)

Existing: `profiles`, `roles`, `audit_log`, `leads`.
New: `apps`, `app_access`, `projects`, `project_members`, `project_stages`,
`milestones`, `project_updates`, `clients`, `client_users`, `quotes`,
`quote_items`, `invoices`, `invoice_items`, `tickets`, `ticket_messages`,
`login_attempts`.

## Cost

The existing Vercel project and Supabase project, plus a free CAPTCHA. No new
paid service. Supabase's free plan fits a team this size; confirm its current
limits when clients are added.

## Still needed from the owner

1. The list of apps for the launcher, with their web addresses.
2. Add `portal.wefik.in` in Vercel and its DNS record (when Phase 1 is ready).
3. The project stages to show clients (the list above is a starting point).
