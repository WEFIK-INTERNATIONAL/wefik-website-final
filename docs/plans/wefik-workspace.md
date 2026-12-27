# WEFIK Workspace — plan

Status: idea, written up for review. Nothing here is built yet.

## The idea

wefik.in gets one private door for the WEFIK team: **Login**. Behind it is
**WEFIK Workspace**, a single place where an employee signs in once and finds
every internal tool: WEFIK HRMS, the leads list, and the other WEFIK apps.

It grows in four steps:

1. **Login gateway**: a secure sign-in for WEFIK employees only, then a
   launcher with a tile for each internal app.
2. **Project tracker**: every WEFIK client project in one list, with who runs
   it and where it stands.
3. **Quotations and invoices**: employees with permission create quotes, turn
   accepted quotes into invoices, and track payment.
4. **Client portal**: clients sign in to see their own project's status, their
   coordinator and manager, the latest updates, and to raise tickets.

Visitors see nothing new except a small Login link. Everything else is for
signed-in people only.

## What already exists (we build on this, not from zero)

The site already has a staff portal, switched off:

- `/login` and `/portal` pages, turned on by `NEXT_PUBLIC_PORTAL_ENABLED`.
  While it is off, both return "not found". When it is on, the footer shows a
  "Staff Portal" link.
- Sign-in through **Supabase Auth**, the same Supabase project that already
  stores website leads.
- Roles: super admin, admin, manager, employee, viewer
  (`src/lib/auth/rbac.js`), an admin screen to invite staff and assign roles,
  and an audit log.
- Rate limiting helpers (`src/lib/ratelimit.js`) and tests for the guards.

Also in place: the `leads` table with WhatsApp and Telegram alerts, WEFIK HRMS
(its own repo), and other WEFIK apps with their own logins.

## One correction: "static, no backend"

A login page cannot block brute force or rate-limit attempts if it is purely
static. Something on a server has to count the attempts and say no. The good
news is we don't need to build or run a new backend: **Supabase Auth plus the
site's existing server routes on Vercel** already do this job. No new server,
no new paid service.

## Phase 1 — Login gateway (first to build)

**Who can get in**

- WEFIK employees only. No public sign-up: an admin invites each person.
- Only `@wefik.in` email addresses are accepted.
- Clients come later, with separate accounts (Phase 4), and never see
  employee tools.

**What they see after signing in**

- A launcher: one tile per app, showing only the apps their role allows.
  First tiles: WEFIK HRMS, Leads, and the other WEFIK apps.
- In Phase 1, each app keeps its own login and the tile opens it. Single
  sign-on (log in once for all apps) is a later step, per app.

**Security**

| Threat | Protection |
| --- | --- |
| Password guessing (brute force) | Limit per IP and per account, e.g. 5 failed tries in 15 minutes, then a cooldown; a CAPTCHA (Cloudflare Turnstile, free) after repeated failures |
| Too many requests | Rate limits on every sign-in and API route |
| SQL injection | No hand-written SQL from user input; Supabase queries are parameterised, and database row-level security (RLS) limits each user to their own rows |
| Stolen passwords | Supabase stores only hashed passwords; two-factor (authenticator app) required for admins, optional for everyone else |
| Session theft | Secure, httpOnly, SameSite cookies; sessions expire; sign out everywhere from the admin screen |
| Account guessing | The same "email or password is wrong" message for every failure |
| Search engines | `/login` and `/portal` stay out of Google (noindex) |
| Accountability | Every sign-in, failed attempt and role change goes into the audit log |

## Phase 2 — Project tracker (employees)

Each project records:

- client, service, start and due dates;
- **coordinator**, **manager** and team members;
- a status from a fixed list, for example: Lead → Proposal → In progress →
  Review → Delivered → Maintenance;
- milestones, short updates (who posted, when), and links to files.

Views: "my projects", all projects (managers and admins), and filters by
status, person and client.

## Phase 3 — Quotations and invoices (permission-based)

- Only people given the "quotes" or "invoices" permission can create them.
- Quote → (client accepts) → invoice → (paid) → project, so nothing is typed
  twice.
- Numbering, GST fields, PDF download, and status: draft, sent, accepted or
  paid.
- Check the `WEFIK-INTERNATIONAL/webill` repo first: it may already cover
  billing and could be reused instead of rebuilt.

## Phase 4 — Client portal

- A client is invited to their own project and sees only that: status,
  coordinator and manager, latest updates, milestones and their invoices.
- They can raise a **ticket** (question, change request, bug) and follow
  replies. The project team is notified by email or the existing alert bots.
- Strict separation: row-level security in the database, so a client can
  never load another client's data, even by changing a URL.

## Roles

| Role | Gateway | Projects | Quotes and invoices | Clients and tickets | Users |
| --- | --- | --- | --- | --- | --- |
| Super admin / admin | All apps | All | Create and approve | All | Invite, assign roles |
| Manager | Assigned apps | Their team's | Create | Their projects | — |
| Employee | Assigned apps | Assigned to them | If granted | Their projects | — |
| Client | — | Their own, read-only | Their own invoices | Raise and reply | — |

## Data (Supabase tables, sketch)

`profiles` and `roles` (exist), `apps` (launcher tiles), `app_access`,
`projects`, `project_members`, `project_updates`, `milestones`, `clients`,
`client_users`, `quotes`, `quote_items`, `invoices`, `invoice_items`,
`tickets`, `ticket_messages`, `audit_log` (exists).

## Cost

Uses the existing Vercel site and Supabase project. Supabase's free plan
covers a team this size; confirm its current limits when Phase 4 adds
clients.

## Decisions needed before building

1. Which apps go on the launcher first, with their URLs.
2. Is every employee on an `@wefik.in` address, or are some on others?
3. Where the Login link goes: the footer only (as today), or the top menu too.
4. Reuse `webill` for invoices, or build fresh?
5. Client portal address: wefik.in/portal, or its own subdomain.
