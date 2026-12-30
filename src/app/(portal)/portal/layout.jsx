import { requirePortalPage, getPermissionOverrides } from "@/lib/auth/server";
import { PERMISSIONS, hasPermission } from "@/lib/auth/rbac";
import PortalNav from "./PortalNav";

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
  const { profile, user } = await requirePortalPage(PERMISSIONS.USERS_READ, {
    allowPasswordChange: true,
    deniedTo: "/login",
  });
  const o = await getPermissionOverrides(user.id);
  const can = (p) => hasPermission(profile.role, p, o.granted, o.revoked);
  const items = [
    { id: "home", href: "/portal", label: "Home" },
    can(PERMISSIONS.PROSPECTS_VIEW) && {
      id: "prospects",
      href: "/portal/prospects",
      label: "Prospects",
    },
    can(PERMISSIONS.LEADS_READ) && {
      id: "leads",
      href: "/portal/leads",
      label: "Leads",
    },
    can(PERMISSIONS.CAREERS_READ) && {
      id: "careers",
      href: "/portal/careers",
      label: "Careers",
    },
    can(PERMISSIONS.DOCUMENTS) && {
      id: "documents",
      href: "/portal/documents",
      label: "Documents",
    },
    { id: "activity", href: "/portal/activity", label: "Activity" },
    can(PERMISSIONS.USERS_ROLES) && {
      id: "people",
      href: "/portal/admin",
      label: "People",
    },
  ].filter(Boolean);
  return (
    <>
      {!profile.must_change_password && <PortalNav items={items} />}
      <div className="mx-auto w-full max-w-7xl p-4 sm:p-6 md:p-8">
        {children}
      </div>
    </>
  );
}
