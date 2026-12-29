"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Users,
  Inbox,
  MessageSquare,
  FileEdit,
  ExternalLink,
  LogOut,
  KeyRound,
  AppWindow,
  Briefcase,
  Target,
} from "lucide-react";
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
} from "../ui";

function Tile({ href, external, icon: Icon, title, text, cta }) {
  const body = (
    <>
      <div>
        <div className={tileIcon}>
          <Icon className="h-5 w-5" />
        </div>
        <h2 className="mb-1 text-base font-bold">{title}</h2>
        {text && <p className={`leading-relaxed ${muted}`}>{text}</p>}
      </div>
      <div className={tileFoot}>
        <span>{cta}</span>
        {external ? (
          <ExternalLink className="h-3.5 w-3.5" />
        ) : (
          <span className="transition-transform group-hover:translate-x-1">
            &rarr;
          </span>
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
              title={app.name}
              text={app.description}
              cta={`Open ${app.name}`}
            />
          ))}

          {access.leads && (
            <Tile
              href="/portal/leads"
              icon={Inbox}
              title="Leads"
              text="Enquiries from the website contact forms and WeFu chat."
              cta="View leads"
            />
          )}

          {access.prospects && (
            <Tile
              href="/portal/prospects"
              icon={Target}
              title="Prospects"
              text="The WEFIK Lead Sheet: leads to review, follow-ups due and the outreach log."
              cta="Open prospects"
            />
          )}

          {access.careers && (
            <Tile
              href="/portal/careers"
              icon={Briefcase}
              title="Careers"
              text="Applicants for every open role: resumes, shortlist, status and notes."
              cta="Review applicants"
            />
          )}

          {access.admin && (
            <Tile
              href="/portal/admin"
              icon={Users}
              title="People and apps"
              text="Create accounts, reset passwords, manage the app list and read the audit log."
              cta="Open admin"
            />
          )}

          <Tile
            href={
              process.env.NEXT_PUBLIC_MATTERMOST_URL || "https://team.wefik.in"
            }
            external
            icon={MessageSquare}
            title="Team chat"
            text="Open internal team channels and engineering chat."
            cta="Launch chat"
          />

          {access.studio && (
            <Tile
              href="/studio"
              icon={FileEdit}
              title="Content studio"
              text="Write and edit case studies and articles in Sanity."
              cta="Open studio"
            />
          )}
        </div>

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
