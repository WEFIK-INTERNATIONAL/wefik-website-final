import { NextResponse } from "next/server";
import { isPortalEnabled, requireServerPermission } from "@/lib/auth/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { PERMISSIONS } from "@/lib/auth/rbac";
import { parseApp } from "@/lib/portal/apps";
import { isSameOrigin } from "@/lib/auth/portal-security";
import { logActivity, cleanReason } from "@/lib/activity/log";

export const dynamic = "force-dynamic";

const json = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

const FIELDS = "id, name, description, url, allowed_roles, sort";

async function guard(request) {
  if (!isPortalEnabled())
    return { response: json({ error: "Not found." }, 404) };
  if (!isSameOrigin(request))
    return { response: json({ error: "Forbidden." }, 403) };
  const auth = await requireServerPermission(PERMISSIONS.APPS_MANAGE);
  if (!auth.authorized)
    return { response: json({ error: auth.error }, auth.status) };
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
  await logActivity({
    actor: g.auth.profile,
    action: "apps.add",
    category: "apps",
    summary: `Added the app "${data.name}" to the launcher`,
    target: { type: "app", id: data.id, label: data.name },
    reason: cleanReason(g.body.reason) ?? "Added to the workspace launcher",
    reasonSource: cleanReason(g.body.reason) ? "user" : "system",
    details: { after: data },
    request,
  });
  return json({ app: data }, 201);
}

export async function PATCH(request) {
  const g = await guard(request);
  if (g.response) return g.response;
  if (typeof g.body.id !== "string")
    return json({ error: "Missing app." }, 400);
  const parsed = parseApp(g.body);
  if (parsed.error) return json({ error: parsed.error }, 400);
  const { data: before } = await g.admin
    .from("portal_apps")
    .select(FIELDS)
    .eq("id", g.body.id)
    .maybeSingle();
  const { data, error } = await g.admin
    .from("portal_apps")
    .update({ ...parsed.app, updated_at: new Date().toISOString() })
    .eq("id", g.body.id)
    .select(FIELDS)
    .maybeSingle();
  if (error) return json({ error: "Could not save the app." }, 500);
  if (!data) return json({ error: "App not found." }, 404);
  await logActivity({
    actor: g.auth.profile,
    action: "apps.update",
    category: "apps",
    summary: `Edited the app "${data.name}"`,
    target: { type: "app", id: data.id, label: data.name },
    reason: cleanReason(g.body.reason) ?? "Updated app details",
    reasonSource: cleanReason(g.body.reason) ? "user" : "system",
    details: { before, after: data },
    request,
  });
  return json({ app: data });
}

export async function DELETE(request) {
  const g = await guard(request);
  if (g.response) return g.response;
  if (typeof g.body.id !== "string")
    return json({ error: "Missing app." }, 400);
  const { data, error } = await g.admin
    .from("portal_apps")
    .delete()
    .eq("id", g.body.id)
    .select("id, name")
    .maybeSingle();
  if (error) return json({ error: "Could not remove the app." }, 500);
  if (!data) return json({ error: "App not found." }, 404);
  await logActivity({
    actor: g.auth.profile,
    action: "apps.remove",
    category: "apps",
    summary: `Removed the app "${data.name}" from the launcher`,
    target: { type: "app", id: data.id, label: data.name },
    reason: cleanReason(g.body.reason) ?? "Removed from the workspace launcher",
    reasonSource: cleanReason(g.body.reason) ? "user" : "system",
    details: { before: data },
    request,
  });
  return json({ ok: true });
}
