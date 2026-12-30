/**
 * Role-Based Access Control (RBAC) Definitions & Guard Utilities
 * Location: src/lib/auth/rbac.js
 */

export const ROLES = {
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin",
  MANAGER: "manager",
  HR: "hr",
  EMPLOYEE: "employee",
  INTERN: "intern",
  VIEWER: "viewer",
};

// The one account with a real inbox. Only it can reset other people's
// passwords, because @wefik.in staff addresses cannot receive email.
export const SUPER_ADMIN_EMAIL = "info@wefik.in";
export const STAFF_EMAIL_DOMAIN = "wefik.in";

export const ROLE_LABELS = {
  super_admin: "Super admin",
  admin: "Admin",
  manager: "Manager",
  hr: "HR",
  employee: "Employee",
  intern: "Intern",
  viewer: "Viewer",
};

export const PERMISSIONS = {
  USERS_READ: "users.read",
  USERS_WRITE: "users.write",
  USERS_ROLES: "users.roles",
  LISTINGS_WRITE: "listings.write",
  CONTENT_PUBLISH: "content.publish",
  AUDIT_READ: "audit.read",
  LEADS_READ: "leads.read",
  APPS_MANAGE: "apps.manage",
  PASSWORDS_RESET: "passwords.reset",
  CAREERS_READ: "careers.read",
  CAREERS_MANAGE: "careers.manage",
  PROSPECTS_VIEW: "prospects.view",
  PROSPECTS_EDIT: "prospects.edit",
  CAREERS_DELETE: "careers.delete",
  DOCUMENTS: "documents.use",
};

// Permissions an admin may grant to (or take from) one person, on top of
// their role. Stored in public.user_permissions.
export const GRANTABLE = [
  PERMISSIONS.PROSPECTS_EDIT,
  PERMISSIONS.CAREERS_DELETE,
  PERMISSIONS.DOCUMENTS,
];

export const ROLE_PERMISSIONS = {
  [ROLES.SUPER_ADMIN]: [
    PERMISSIONS.USERS_READ,
    PERMISSIONS.USERS_WRITE,
    PERMISSIONS.USERS_ROLES,
    PERMISSIONS.LISTINGS_WRITE,
    PERMISSIONS.CONTENT_PUBLISH,
    PERMISSIONS.AUDIT_READ,
    PERMISSIONS.LEADS_READ,
    PERMISSIONS.APPS_MANAGE,
    PERMISSIONS.PASSWORDS_RESET,
    PERMISSIONS.CAREERS_READ,
    PERMISSIONS.CAREERS_MANAGE,
    PERMISSIONS.PROSPECTS_VIEW,
    PERMISSIONS.PROSPECTS_EDIT,
    PERMISSIONS.CAREERS_DELETE,
    PERMISSIONS.DOCUMENTS,
  ],
  [ROLES.ADMIN]: [
    PERMISSIONS.USERS_READ,
    PERMISSIONS.USERS_WRITE,
    PERMISSIONS.USERS_ROLES,
    PERMISSIONS.LISTINGS_WRITE,
    PERMISSIONS.CONTENT_PUBLISH,
    PERMISSIONS.AUDIT_READ,
    PERMISSIONS.LEADS_READ,
    PERMISSIONS.APPS_MANAGE,
    PERMISSIONS.CAREERS_READ,
    PERMISSIONS.CAREERS_MANAGE,
    PERMISSIONS.PROSPECTS_VIEW,
    PERMISSIONS.PROSPECTS_EDIT,
    PERMISSIONS.CAREERS_DELETE,
    PERMISSIONS.DOCUMENTS,
  ],
  [ROLES.MANAGER]: [
    PERMISSIONS.USERS_READ,
    PERMISSIONS.LISTINGS_WRITE,
    PERMISSIONS.CONTENT_PUBLISH,
    PERMISSIONS.LEADS_READ,
    PERMISSIONS.CAREERS_READ,
    PERMISSIONS.PROSPECTS_VIEW,
  ],
  // HR reviews applicants: sees them, opens resumes, shortlists, adds notes.
  // Its document access covers people documents only (lib/documents/model.js).
  [ROLES.HR]: [
    PERMISSIONS.USERS_READ,
    PERMISSIONS.CAREERS_READ,
    PERMISSIONS.CAREERS_MANAGE,
    PERMISSIONS.PROSPECTS_VIEW,
    PERMISSIONS.DOCUMENTS,
  ],
  // Everyone else views the Lead Sheet; editing is granted per person.
  [ROLES.EMPLOYEE]: [
    PERMISSIONS.USERS_READ,
    PERMISSIONS.CONTENT_PUBLISH,
    PERMISSIONS.PROSPECTS_VIEW,
  ],
  [ROLES.INTERN]: [PERMISSIONS.USERS_READ, PERMISSIONS.PROSPECTS_VIEW],
  [ROLES.VIEWER]: [PERMISSIONS.USERS_READ, PERMISSIONS.PROSPECTS_VIEW],
};

/**
 * Checks whether a given role possesses a requested permission
 */
export function hasPermission(
  role,
  permission,
  customPermissions = [],
  revoked = []
) {
  if (!role) return false;

  // Per-person overrides: only grantable permissions, and never for the
  // super admin, whose access can't be reduced.
  const grantable =
    GRANTABLE.includes(permission) && role !== ROLES.SUPER_ADMIN;
  if (grantable && revoked.includes(permission)) return false;
  if (customPermissions.includes(permission)) return true;

  const allowedPermissions = ROLE_PERMISSIONS[role] || [];
  return allowedPermissions.includes(permission);
}

/** Whether an actor may grant or remove a per-person permission for target. */
export function canGrantPermission(
  actorId,
  actorRole,
  targetId,
  targetRole,
  permission
) {
  if (!GRANTABLE.includes(permission)) return false;
  if (!actorId || actorId === targetId) return false;
  if (![ROLES.SUPER_ADMIN, ROLES.ADMIN].includes(actorRole)) return false;
  // Admins and the super admin have it by role; only the super admin changes admins.
  if (targetRole === ROLES.SUPER_ADMIN) return false;
  if (targetRole === ROLES.ADMIN) return actorRole === ROLES.SUPER_ADMIN;
  return true;
}

/**
 * Validates whether an actor can modify a target user's role
 * Rule: Nobody can edit their own role, and only admins/super_admins can assign roles
 */
export function canModifyRole(
  actorId,
  actorRole,
  targetUserId,
  targetCurrentRole,
  newRole
) {
  if (!actorId || !targetUserId) return false;
  if (actorId === targetUserId) {
    // Self-role modification is strictly forbidden
    return false;
  }
  if (actorRole === ROLES.SUPER_ADMIN) return true;
  if (actorRole !== ROLES.ADMIN) return false;
  // Only the super admin grants or changes admin and super admin roles.
  const senior = [ROLES.SUPER_ADMIN, ROLES.ADMIN];
  return !senior.includes(targetCurrentRole) && !senior.includes(newRole);
}

/**
 * Whether an actor may manage another person's account (create, suspend,
 * reactivate). Nobody manages their own account this way, only admins and the
 * super admin manage accounts, and only the super admin touches admin or
 * super admin accounts.
 */
export function canManageAccount(actorId, actorRole, targetId, targetRole) {
  if (!actorId || actorId === targetId) return false;
  if (actorRole === ROLES.SUPER_ADMIN) return true;
  if (actorRole !== ROLES.ADMIN) return false;
  return targetRole !== ROLES.SUPER_ADMIN && targetRole !== ROLES.ADMIN;
}

/**
 * Only the super admin resets passwords, and never their own through this
 * path (they change it like everyone else, or by email recovery).
 */
export function canResetPassword(actorId, actorRole, targetId) {
  return (
    Boolean(actorId) && actorId !== targetId && actorRole === ROLES.SUPER_ADMIN
  );
}

/** Roles an actor may give to a new or existing account. */
export function assignableRoles(actorRole) {
  if (actorRole === ROLES.SUPER_ADMIN) return Object.values(ROLES);
  if (actorRole === ROLES.ADMIN) {
    return Object.values(ROLES).filter(
      (r) => r !== ROLES.SUPER_ADMIN && r !== ROLES.ADMIN
    );
  }
  return [];
}
