import { ROLES } from "@/lib/auth/rbac";

/** Validates a launcher tile; returns { app } or { error }. */
export function parseApp(body) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const url = typeof body.url === "string" ? body.url.trim() : "";
  const roles = Array.isArray(body.allowedRoles) ? body.allowedRoles : [];
  const sort = Number.isInteger(body.sort) ? body.sort : 0;

  if (!name || name.length > 60)
    return { error: "Give the app a name (up to 60 characters)." };
  if (description.length > 160)
    return { error: "Keep the description under 160 characters." };
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return {
      error: "Enter the app's full web address, starting with https://",
    };
  }
  if (parsed.protocol !== "https:" || url.length > 500 || /\s/.test(url)) {
    return {
      error: "Enter the app's full web address, starting with https://",
    };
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
