import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

/** Records a portal change in public.audit_logs; never blocks the change. */
export async function audit(actorId, action, targetId, details, ip) {
  try {
    await getSupabaseAdmin()
      .from("audit_logs")
      .insert({
        actor_id: actorId,
        action,
        target_id: targetId,
        details,
        ip_address: ip ?? null,
      });
  } catch (err) {
    console.error("[audit]", err?.message || err);
  }
}
