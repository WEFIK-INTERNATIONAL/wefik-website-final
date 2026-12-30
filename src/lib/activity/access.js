// Who may see whose portal activity, and how much of it. Pure functions;
// the server applies them before returning any activity row.
//
// Defaults:
//   - everyone sees their own activity;
//   - the super admin sees everything;
//   - admins see all non-admin staff;
//   - nobody else sees anyone else's activity.
// Grants (public.activity_access_grants) add access for a viewer over a
// role or one person, at a level. Only the super admin may grant access to
// admins' or the super admin's activity.

import { ROLES } from "@/lib/auth/rbac";

export const LEVELS = ["none", "summary", "standard", "full"];
export const LEVEL_LABELS = {
  summary: "Summary: what and when",
  standard: "Standard: plus target and reason",
  full: "Full: plus before/after details, IP and device",
};
const rank = (l) => LEVELS.indexOf(l ?? "none");
const max = (a, b) => (rank(a) >= rank(b) ? a : b);
const min = (a, b) => (rank(a) <= rank(b) ? a : b);

export const PROTECTED_ROLES = [ROLES.SUPER_ADMIN, ROLES.ADMIN];
export const isProtected = (role) => PROTECTED_ROLES.includes(role);

const live = (g, now) =>
  !g.revoked_at && (!g.expires_at || Date.parse(g.expires_at) > now.getTime());

/**
 * The level a viewer has over activity by someone with `targetId` and
 * `targetRole`. targetId null means a system or anonymous event (such as a
 * failed sign-in for an unknown email): admins and the super admin see it.
 */
export function levelFor(viewer, target, grants = [], now = new Date()) {
  if (!viewer?.id) return "none";
  if (viewer.role === ROLES.SUPER_ADMIN) return "full";
  if (!target?.id) return viewer.role === ROLES.ADMIN ? "full" : "none";
  if (target.id === viewer.id) return "full";

  let level = "none";
  if (viewer.role === ROLES.ADMIN && !isProtected(target.role)) level = "full";
  for (const g of grants) {
    if (g.viewer_id !== viewer.id || !live(g, now)) continue;
    const hits =
      (g.scope_type === "user" && g.scope_value === target.id) ||
      (g.scope_type === "role" && g.scope_value === target.role);
    if (hits) level = max(level, g.level);
  }
  return level;
}

/**
 * For a logged row, the level allowed, judged by the actor's role when they
 * acted and their role now: the stricter of the two wins, so a former admin's
 * activity stays protected and a promotion protects past activity too.
 */
export function levelForRow(
  viewer,
  row,
  currentRoles = {},
  grants = [],
  now = new Date()
) {
  const id = row.actor_id ?? null;
  const then = levelFor(viewer, { id, role: row.actor_role }, grants, now);
  const nowRole = id ? currentRoles[id] : undefined;
  if (!nowRole || nowRole === row.actor_role) return then;
  return min(then, levelFor(viewer, { id, role: nowRole }, grants, now));
}

const SUMMARY_FIELDS = [
  "id",
  "occurred_at",
  "actor_id",
  "actor_name",
  "actor_role",
  "action",
  "category",
  "summary",
  "outcome",
];
const STANDARD_FIELDS = [
  ...SUMMARY_FIELDS,
  "actor_email",
  "target_type",
  "target_id",
  "target_label",
  "reason",
  "reason_source",
];
const FULL_FIELDS = [
  ...STANDARD_FIELDS,
  "details",
  "ip_address",
  "user_agent",
  "request_id",
  "hash",
  "prev_hash",
];
const FIELDS = {
  summary: SUMMARY_FIELDS,
  standard: STANDARD_FIELDS,
  full: FULL_FIELDS,
};

/** The row with only the fields the level allows, plus the level itself. */
export function maskRow(row, level) {
  const keep = FIELDS[level];
  if (!keep) return null;
  return {
    ...Object.fromEntries(keep.filter((k) => k in row).map((k) => [k, row[k]])),
    _level: level,
  };
}

/**
 * Whether `actor` may grant `viewer` access over `scope`
 * ({ type: "role" | "user", value, role }) where scope.role is the person's
 * role for a user scope. Returns { ok } or { error }.
 */
export function canGrant(actor, viewer, scope, level) {
  if (!LEVELS.slice(1).includes(level)) return { error: "Choose a level." };
  if (![ROLES.SUPER_ADMIN, ROLES.ADMIN].includes(actor?.role))
    return { error: "Only admins can grant activity access." };
  if (!viewer?.id) return { error: "Choose who gets access." };
  if (viewer.id === actor.id)
    return { error: "You can't grant access to yourself." };
  if (viewer.role === ROLES.SUPER_ADMIN)
    return { error: "The super admin already sees everything." };
  if (scope?.type === "user" && scope.value === viewer.id)
    return { error: "Everyone already sees their own activity." };
  const targetRole = scope?.type === "role" ? scope.value : scope?.role;
  if (scope?.type === "role" && !Object.values(ROLES).includes(scope.value))
    return { error: "Unknown role." };
  if (!targetRole) return { error: "Choose whose activity." };
  if (isProtected(targetRole) && actor.role !== ROLES.SUPER_ADMIN) {
    return {
      error: "Only the super admin can grant access to admins' activity.",
    };
  }
  return { ok: true };
}

/** Whether `actor` may revoke a grant: the super admin any; admins non-protected scopes. */
export function canRevoke(actor, grant, scopeRole) {
  if (actor?.role === ROLES.SUPER_ADMIN) return true;
  if (actor?.role !== ROLES.ADMIN) return false;
  return !isProtected(
    grant.scope_type === "role" ? grant.scope_value : scopeRole
  );
}
