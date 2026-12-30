"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  UsersThree as Users,
  Tray as Inbox,
  ChatsCircle as MessageSquare,
  PencilSimpleLine as FileEdit,
  ArrowSquareOut as ExternalLink,
  SignOut as LogOut,
  Key as KeyRound,
  AppWindow,
  Briefcase,
  Target,
  ArrowRight,
  ClockCounterClockwise,
  ShieldCheck,
  SealCheck,
} from "@phosphor-icons/react";
import { ROLE_LABELS } from "@/lib/auth/rbac";
import {
  card,
  muted,
  pill,
  secondaryButton,
  tile,
  tileIcon,
  tileFoot,
  sendJson,
  TONES,
  toneFor,
} from "../ui";
import { PRODUCTS } from "@/lib/products";

// Matches a launcher app to a WEFIK product so it shows the product's logo.
const productFor = (name = "") => {
  const n = name.toLowerCase();
  return PRODUCTS.find(
    (p) =>
      n.includes(p.name.toLowerCase()) || n.includes(p.slug.replace(/-/g, " "))
  );
};

function Tile({
  href,
  external,
  icon: Icon,
  tone = "slate",
  logo,
  title,
  text,
  cta,
}) {
  const body = (
    <>
      <div>
        {logo ? (
          <div className="mb-4 flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-black/10 ring-inset">
            {/* eslint-disable-next-line @next/next/no-img-element -- small static product logo */}
            <img
              src={logo}
              alt=""
              width="28"
              height="28"
              className="h-7 w-7 object-contain"
            />
          </div>
        ) : (
          <div className={`${tileIcon} ${TONES[tone]}`}>
            <Icon size={22} weight="duotone" aria-hidden="true" />
          </div>
        )}
        <h2 className="mb-1 text-base font-bold tracking-tight">{title}</h2>
        {text && <p className={`leading-relaxed ${muted}`}>{text}</p>}
      </div>
      <div className={tileFoot}>
        <span>{cta}</span>
        {external ? (
          <ExternalLink size={14} aria-hidden="true" />
        ) : (
          <ArrowRight
            size={14}
            className="transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        )}
      </div>
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={tile}>
      {body}
    </a>
  ) : (
    <Link href={href} className={tile}>
      {body}
    </Link>
  );
}

export default function PortalClient({ profile, apps = [], access = {} }) {
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    await sendJson("/api/portal/logout", "POST", {});
    // A full page load, so no cached portal page survives signing out.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load is the point here
    window.location.assign("/login");
  };

  return (
    <div className="space-y-8">
      <div
        className={`flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-8 ${card}`}
      >
        <div className="space-y-1">
          <div className={pill}>
            {ROLE_LABELS[profile.role] || profile.role}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Welcome back, {profile.full_name}
          </h1>
          <p className={muted}>
            Signed in as <span className="font-mono">{profile.email}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2 self-start sm:self-center">
          <Link href="/portal/password" className={secondaryButton}>
            <KeyRound className="h-3.5 w-3.5" />
            <span>Change password</span>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className={secondaryButton}
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      <section aria-labelledby="apps-heading" className="space-y-4">
        <h2
          id="apps-heading"
          className="text-sm font-bold tracking-wider uppercase"
        >
          Your apps
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {apps.map((app) => (
            <Tile
              key={app.id}
              href={app.url}
              external
              icon={AppWindow}
              tone={toneFor(app.name)}
              logo={productFor(app.name)?.logo}
              title={app.name}
              text={app.description}
              cta={`Open ${app.name}`}
            />
          ))}

          {access.leads && (
            <Tile
              href="/portal/leads"
              icon={Inbox}
              tone="blue"
              title="Leads"
              text="Enquiries from the website contact forms and WeFu chat."
              cta="View leads"
            />
          )}

          {access.prospects && (
            <Tile
              href="/portal/prospects"
              icon={Target}
              tone="orange"
              title="Prospects"
              text="The WEFIK Lead Sheet: leads to review, follow-ups due and the outreach log."
              cta="Open prospects"
            />
          )}

          {access.careers && (
            <Tile
              href="/portal/careers"
              icon={Briefcase}
              tone="violet"
              title="Careers"
              text="Applicants for every open role: resumes, shortlist, status and notes."
              cta="Review applicants"
            />
          )}

          {access.documents && (
            <Tile
              href="/portal/documents"
              icon={SealCheck}
              tone="teal"
              title="Documents"
              text="Numbers for offer letters, certificates, quotations and invoices, with a QR code to verify them."
              cta="Open documents"
            />
          )}

          {access.admin && (
            <Tile
              href="/portal/admin"
              icon={Users}
              tone="indigo"
              title="People and apps"
              text="Create accounts, manage roles and access, and the app list."
              cta="Open admin"
            />
          )}

          <Tile
            href="/portal/activity"
            icon={ClockCounterClockwise}
            tone="slate"
            title="Activity"
            text={
              access.activityOthers
                ? "Your own activity, and the team activity you're allowed to see."
                : "Everything you've done in the workspace, with when and why."
            }
            cta="View activity"
          />

          <Tile
            href={
              process.env.NEXT_PUBLIC_MATTERMOST_URL || "https://team.wefik.in"
            }
            external
            icon={MessageSquare}
            tone="teal"
            title="Team chat"
            text="Open internal team channels and engineering chat."
            cta="Launch chat"
          />

          {access.studio && (
            <Tile
              href="/studio"
              icon={FileEdit}
              tone="rose"
              title="Content studio"
              text="Write and edit case studies and articles in Sanity."
              cta="Open studio"
            />
          )}
        </div>

        <p className={`flex items-start gap-2 ${muted}`}>
          <ShieldCheck
            size={16}
            weight="duotone"
            className="mt-px shrink-0"
            aria-hidden="true"
          />
          <span>
            Actions in the WEFIK Workspace are recorded for security and
            accountability: what was done, when, by whom and why. You can always
            see your own{" "}
            <Link href="/portal/activity" className="font-semibold underline">
              activity
            </Link>
            .
          </span>
        </p>

        {apps.length === 0 && access.admin && (
          <p className={muted}>
            No other apps yet. Add WEFIK HRMS and the rest from{" "}
            <Link
              href="/portal/admin?tab=apps"
              className="font-semibold underline"
            >
              People and apps
            </Link>
            .
          </p>
        )}
      </section>
    </div>
  );
}
