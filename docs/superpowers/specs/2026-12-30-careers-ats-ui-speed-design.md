# Careers hiring tools, portal polish, speed: design

Approved by the owner on 30 Dec 2026 ("yes go ahead").

## Hiring tools (careers)
- Reject: a reason from a fixed list plus an optional note; a tick box (off
  by default) sends a polite rejection email from info@wefik.in.
- Archive (HR and admins): hides the candidate, can be undone.
- Permanent delete: admins by role; HR only if an admin grants
  careers.delete to that person. Typed reason required. Removes the Sanity
  document and the Cloudinary resume. The activity log keeps who, when, why,
  role and stage, never the candidate's name, email or phone.
- Tags: chosen from a list admins manage; filter by tag.
- Board view (columns per stage, drag to move) next to the list view.
- Bulk select: move stage, reject, tag, archive.
- Ratings: each reviewer 1-5 stars; average shown.
- Search by name or email; filters for role, stage, tag, rating, archived.
- Retention: rejected and withdrawn candidates deleted automatically 12
  months after their last update (daily cron), logged as system actions.
- Managers: view only (unchanged).

## Portal polish (my calls)
Same theme and colours. Calmer surfaces, consistent page headers, tighter
type scale, loading skeletons, the careers screen rebuilt as list/board with
a side panel for one candidate, so the page isn't a wall of forms.

## Speed and safety (my calls)
- Vercel already serves Brotli/gzip; verified, not re-implemented.
- Upstash Redis (already a dependency) caches the slow reads: the Lead
  Sheet (30 s) and careers lists (60 s), cleared on every write; falls
  back to memory if Redis isn't configured.
- Icon imports tree-shaken (optimizePackageImports).
- Double-submit protection: identical requests in flight are sent once;
  buttons disable while saving; server writes are idempotent where it
  matters (delete of a missing candidate answers "already deleted").
