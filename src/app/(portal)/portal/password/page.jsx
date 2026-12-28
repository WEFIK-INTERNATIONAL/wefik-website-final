import { requirePortalPage } from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";
import PasswordClient from "./PasswordClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "Change password" };

export default async function PasswordPage() {
  const { profile } = await requirePortalPage(PERMISSIONS.USERS_READ, {
    allowPasswordChange: true,
    deniedTo: "/login",
  });
  return (
    <PasswordClient
      email={profile.email}
      mustChange={Boolean(profile.must_change_password)}
    />
  );
}
