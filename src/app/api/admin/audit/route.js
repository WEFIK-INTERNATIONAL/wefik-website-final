import { NextResponse } from "next/server";
import {
  isPortalEnabled,
  requireServerPermission,
  createServerSupabaseClient,
} from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isPortalEnabled()) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const authCheck = await requireServerPermission(PERMISSIONS.AUDIT_READ);
  if (!authCheck.authorized) {
    return NextResponse.json(
      { error: authCheck.error },
      { status: authCheck.status }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ auditLogs: [] });
  }

  const { data: auditLogs, error } = await supabase
    .from("audit_logs")
    .select("id, actor_id, action, target_id, details, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    return NextResponse.json(
      { error: "Failed to load audit logs." },
      { status: 500 }
    );
  }

  return NextResponse.json({ auditLogs: auditLogs || [] });
}
