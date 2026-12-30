import "server-only";
import { createHash } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { ROLES } from "@/lib/auth/rbac";
import { levelFor, levelForRow, maskRow } from "./access";
import { logActivity } from "./log";

// Reads activity for a viewer: only rows they may see, only the fields
// their level allows. Every look at someone else's activity is itself
// logged, with the viewer's reason.

const PAGE = 100;
export const CATEGORIES = [
  "auth",
  "people",
  "permissions",
  "activity",
  "apps",
  "careers",
  "prospects",
  "leads",
  "documents",
  "navigation",
];

/** The viewer's live grants. */
export async function viewerGrants(viewerId) {
  const { data } = await getSupabaseAdmin()
    .from("activity_access_grants")
    .select("*")
    .eq("viewer_id", viewerId)
    .is("revoked_at", null);
  return data ?? [];
}

/** Everyone the viewer may see, with the level, from current profiles. */
export async function visiblePeople(viewer, grants) {
  const { data } = await getSupabaseAdmin()
    .from("profiles")
    .select("id, full_name, email, role, status")
    .order("full_name");
  const people = (data ?? [])
    .map((p) => ({
      ...p,
      level: levelFor(viewer, { id: p.id, role: p.role }, grants),
    }))
    .filter((p) => p.level !== "none");
  return {
    people,
    roles: Object.fromEntries((data ?? []).map((p) => [p.id, p.role])),
  };
}

const sig = (o) =>
  createHash("sha256").update(JSON.stringify(o)).digest("hex").slice(0, 16);

/**
 * @param viewer profile of the person asking
 * @param f { person, category, outcome, from, to, q, before, reason }
 * @returns { rows, nextBefore } or { error, status }
 */
export async function readActivity(viewer, f, request, { limit = PAGE } = {}) {
  const grants =
    viewer.role === ROLES.SUPER_ADMIN ? [] : await viewerGrants(viewer.id);
  const { people, roles } = await visiblePeople(viewer, grants);
  const others = f.person ? f.person !== viewer.id : true;
  const seesOthers =
    viewer.role === ROLES.SUPER_ADMIN ||
    people.some((p) => p.id !== viewer.id) ||
    viewer.role === ROLES.ADMIN;

  if (
    f.person &&
    f.person !== viewer.id &&
    !people.some((p) => p.id === f.person)
  ) {
    return {
      error: "You don't have access to this person's activity.",
      status: 403,
    };
  }

  // Looking at anyone else's activity needs a reason, and is recorded.
  if (others && seesOthers) {
    const reason = typeof f.reason === "string" ? f.reason.trim() : "";
    if (reason.length < 3)
      return {
        error: "Give a reason for viewing others' activity.",
        status: 400,
        needReason: true,
      };
    const filters = {
      person: f.person ?? "everyone",
      category: f.category ?? "",
      from: f.from ?? "",
      to: f.to ?? "",
      q: f.q ?? "",
    };
    const key = sig({ v: viewer.id, ...filters, reason });
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { data: recent } = await getSupabaseAdmin()
      .from("activity_log")
      .select("id")
      .eq("actor_id", viewer.id)
      .eq("action", "activity.view")
      .gte("occurred_at", since)
      .contains("details", { sig: key })
      .limit(1);
    if (!recent?.length) {
      const who = f.person ? people.find((p) => p.id === f.person) : null;
      await logActivity({
        actor: viewer,
        action: "activity.view",
        category: "activity",
        summary: who
          ? `Viewed the activity of ${who.full_name}`
          : "Viewed team activity",
        target: who
          ? { type: "account", id: who.id, label: who.email }
          : { type: "activity", label: "All visible people" },
        reason,
        reasonSource: "user",
        details: { sig: key, filters },
        request,
      });
    }
  }

  let query = getSupabaseAdmin()
    .from("activity_log")
    .select("*")
    .order("id", { ascending: false })
    .limit(limit);
  if (f.person) query = query.eq("actor_id", f.person);
  else if (viewer.role !== ROLES.SUPER_ADMIN) {
    const ids = [...new Set([viewer.id, ...people.map((p) => p.id)])];
    query =
      viewer.role === ROLES.ADMIN
        ? query.or(`actor_id.is.null,actor_id.in.(${ids.join(",")})`)
        : query.in("actor_id", ids);
  }
  if (f.category && CATEGORIES.includes(f.category))
    query = query.eq("category", f.category);
  if (["success", "denied", "failed"].includes(f.outcome))
    query = query.eq("outcome", f.outcome);
  if (f.from && !Number.isNaN(Date.parse(f.from)))
    query = query.gte("occurred_at", new Date(f.from).toISOString());
  if (f.to && !Number.isNaN(Date.parse(f.to)))
    query = query.lte(
      "occurred_at",
      new Date(Date.parse(f.to) + 864e5 - 1).toISOString()
    );
  if (f.before && /^\d+$/.test(String(f.before)))
    query = query.lt("id", Number(f.before));
  if (f.q) {
    const term = String(f.q)
      .replace(/[%,()]/g, " ")
      .trim()
      .slice(0, 80);
    if (term)
      query = query.or(
        `summary.ilike.%${term}%,target_label.ilike.%${term}%,actor_name.ilike.%${term}%`
      );
  }

  const { data, error } = await query;
  if (error) return { error: "Couldn't load activity.", status: 500 };
  const rows = (data ?? [])
    .map((r) => maskRow(r, levelForRow(viewer, r, roles, grants)))
    .filter(Boolean);
  return {
    rows,
    nextBefore: data?.length === limit ? data.at(-1).id : null,
    people,
  };
}
