import { NextResponse } from "next/server";
import {
  isPortalEnabled,
  createServerSupabaseClient,
  getServerUser,
} from "@/lib/auth/server";
import { logActivity } from "@/lib/activity/log";
import { isSameOrigin } from "@/lib/auth/portal-security";

export const dynamic = "force-dynamic";

export async function POST(request) {
  if (!isPortalEnabled())
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (!isSameOrigin(request))
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const { profile } = await getServerUser();
  if (profile) {
    await logActivity({
      actor: profile,
      action: "auth.sign_out",
      category: "auth",
      summary: "Signed out of the portal",
      reason: "Signed out",
      request,
    });
  }
  const supabase = await createServerSupabaseClient();
  if (supabase) await supabase.auth.signOut();
  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
}
