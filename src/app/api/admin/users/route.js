import { NextResponse } from "next/server";
import {
  isPortalEnabled,
  requireServerPermission,
  createServerSupabaseClient,
} from "@/lib/auth/server";
import {
  PERMISSIONS,
  ROLES,
  SUPER_ADMIN_EMAIL,
  canModifyRole,
  ROLE_LABELS,
} from "@/lib/auth/rbac";
import { logActivity, cleanReason } from "@/lib/activity/log";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isPortalEnabled()) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const authCheck = await requireServerPermission(PERMISSIONS.USERS_READ);
  if (!authCheck.authorized) {
    return NextResponse.json(
      { error: authCheck.error },
      { status: authCheck.status }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ users: [] });
  }

  const { data: users, error } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, status")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Failed to load users." },
      { status: 500 }
    );
  }

  return NextResponse.json({ users: users || [] });
}

export async function POST(req) {
  if (!isPortalEnabled()) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const authCheck = await requireServerPermission(PERMISSIONS.USERS_ROLES);
  if (!authCheck.authorized) {
    return NextResponse.json(
      { error: authCheck.error },
      { status: authCheck.status }
    );
  }

  try {
    const body = await req.json();
    const { targetUserId, newRole } = body;

    if (typeof targetUserId !== "string" || !targetUserId.trim()) {
      return NextResponse.json(
        { error: "targetUserId and newRole are required." },
        { status: 400 }
      );
    }

    if (
      typeof newRole !== "string" ||
      !Object.values(ROLES).includes(newRole)
    ) {
      return NextResponse.json({ error: "Invalid role." }, { status: 400 });
    }

    if (targetUserId === authCheck.user.id) {
      return NextResponse.json(
        {
          error: "Security Policy Violation: You cannot modify your own role.",
        },
        { status: 403 }
      );
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database service unavailable." },
        { status: 503 }
      );
    }

    const { data: target, error: targetError } = await supabase
      .from("profiles")
      .select("id, role, email")
      .eq("id", targetUserId)
      .maybeSingle();

    if (targetError) {
      return NextResponse.json(
        { error: "Failed to load user." },
        { status: 500 }
      );
    }
    if (!target) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    // WEFIK has one super admin: the info@ account with a real inbox.
    if (
      (newRole === ROLES.SUPER_ADMIN && target.email !== SUPER_ADMIN_EMAIL) ||
      (target.email === SUPER_ADMIN_EMAIL && newRole !== ROLES.SUPER_ADMIN)
    ) {
      return NextResponse.json(
        { error: `Only ${SUPER_ADMIN_EMAIL} is the super admin.` },
        { status: 403 }
      );
    }

    const canChange = canModifyRole(
      authCheck.user.id,
      authCheck.profile.role,
      targetUserId,
      target.role,
      newRole
    );
    if (!canChange) {
      return NextResponse.json(
        { error: "Only a super admin can grant or change super admin roles." },
        { status: 403 }
      );
    }

    // A role change needs a reason, and is recorded before it happens: if
    // it can't be recorded, it doesn't happen.
    const reason = cleanReason(body.reason);
    if (!reason) {
      return NextResponse.json(
        {
          error:
            "Give a short reason for the role change (at least 3 characters).",
        },
        { status: 400 }
      );
    }
    const recorded = await logActivity({
      actor: authCheck.profile,
      action: "people.role_change",
      category: "people",
      summary: `Changed the role of ${target.email} from ${ROLE_LABELS[target.role] || target.role} to ${ROLE_LABELS[newRole] || newRole}`,
      target: { type: "account", id: targetUserId, label: target.email },
      reason,
      reasonSource: "user",
      details: { before: target.role, after: newRole },
      request: req,
    });
    if (!recorded) {
      return NextResponse.json(
        {
          error:
            "The change couldn't be recorded, so it wasn't made. Try again.",
        },
        { status: 503 }
      );
    }

    // Row-level security blocks an update silently (no error, no rows), so
    // ask for the changed row back before reporting success.
    const { data: updated, error } = await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", targetUserId)
      .select("id");

    if (error || !updated?.length) {
      return NextResponse.json(
        { error: "Failed to update role." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Role updated to ${newRole}`,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to update role." },
      { status: 500 }
    );
  }
}
