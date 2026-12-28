import { requirePortalPage } from "@/lib/auth/server";
import { PERMISSIONS } from "@/lib/auth/rbac";

export const dynamic = "force-dynamic";

export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AuthenticatedPortalLayout({ children }) {
  // Every portal page needs a signed-in, active WEFIK account. Each page
  // then checks its own permission and the temporary-password rule.
  await requirePortalPage(PERMISSIONS.USERS_READ, {
    allowPasswordChange: true,
    deniedTo: "/login",
  });
  return children;
}
