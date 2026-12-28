import { NextResponse } from "next/server";
import { isPortalEnabled, requireServerPermission } from "@/lib/auth/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { PERMISSIONS, ROLES } from "@/lib/auth/rbac";
import { clientIp, isSameOrigin, writeAudit } from "@/lib/auth/portal-security";

export const dynamic = "force-dynamic";

const json = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

const FIELDS = "id, name, description, url, allowed_roles, sort";

/** Validates a launcher tile; returns { app } or { error }. */
export function parseApp(body) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const url = typeof body.url === "string" ? body.url.trim() : "";
  const roles = Array.isArray(body.allowedRoles) ? body.allowedRoles : [];
  const sort = Number.isInteger(body.sort) ? body.sort : 0;

  if (!name || name.length > 60) return { error: "Give the app a name (up to 60 characters)." };
  if (description.length > 160) return { error: "Keep the description under 160 characters." };
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return { error: "Enter the app's full web address, starting with https://" };
  }
  if (parsed.protocol !== "https:" || url.length > 500 || /\s/.test(url)) {
    return { error: "Enter the app's full web address, starting with https://" };
  }
  const valid = Object.values(ROLES);
  if (!roles.every((r) => valid.includes(r))) return { error: "Unknown role." };

  return {
    app: {
      name,
      description: description || null,
      url: parsed.toString(),
      allowed_roles: [...new Set(roles)],
      sort,
    },
  };
}

async function guard(request) {
  if (!isPortalEnabled()) return { response: json({ error: "Not found." }, 404) };
  if (!isSameOrigin(request)) return { response: json({ error: "Forbidden." }, 403) };
  const auth = await requireServerPermission(PERMISSIONS.APPS_MANAGE);
  if (!auth.authorized) return { response: json({ error: auth.error }, auth.status) };
  let admin;
  try {
    admin = getSupabaseAdmin();
  } catch {
    return { response: json({ error: "Unavailable right now." }, 503) };
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return { response: json({ error: "Invalid request." }, 400) };
  }
  return { auth, admin, body: body || {} };
}

export async function POST(request) {
  const g = await guard(request);
  if (g.response) return g.response;
  const parsed = parseApp(g.body);
  if (parsed.error) return json({ error: parsed.error }, 400);
  const { data, error } = await g.admin
    .from("portal_apps")
    .insert({ ...parsed.app, created_by: g.auth.user.id })
    .select(FIELDS)
    .single();
  if (error) return json({ error: "Could not add the app." }, 500);
  await writeAudit(g.admin, {
    actor_id: g.auth.user.id,
    action: "app_added",
    target_id: data.id,
    ip_address: clientIp(request),
    details: { name: data.name, url: data.url },
  });
  return json({ app: data }, 201);
}

export async function PATCH(request) {
  const g = await guard(request);
  if (g.response) return g.response;
  if (typeof g.body.id !== "string") return json({ error: "Missing app." }, 400);
  const parsed = parseApp(g.body);
  if (parsed.error) return json({ error: parsed.error }, 400);
  const { data, error } = await g.admin
    .from("portal_apps")
    .update({ ...parsed.app, updated_at: new Date().toISOString() })
    .eq("id", g.body.id)
    .select(FIELDS)
    .maybeSingle();
  if (error) return json({ error: "Could not save the app." }, 500);
  if (!data) return json({ error: "App not found." }, 404);
  await writeAudit(g.admin, {
    actor_id: g.auth.user.id,
    action: "app_updated",
    target_id: data.id,
    ip_address: clientIp(request),
    details: { name: data.name, url: data.url },
  });
  return json({ app: data });
}

export async function DELETE(request) {
  const g = await guard(request);
  if (g.response) return g.response;
  if (typeof g.body.id !== "string") return json({ error: "Missing app." }, 400);
  const { data, error } = await g.admin
    .from("portal_apps")
    .delete()
    .eq("id", g.body.id)
    .select("id, name")
    .maybeSingle();
  if (error) return json({ error: "Could not remove the app." }, 500);
  if (!data) return json({ error: "App not found." }, 404);
  await writeAudit(g.admin, {
    actor_id: g.auth.user.id,
    action: "app_removed",
    target_id: data.id,
    ip_address: clientIp(request),
    details: { name: data.name },
  });
  return json({ ok: true });
}
