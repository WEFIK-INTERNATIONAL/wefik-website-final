"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  SignIn,
  UsersThree,
  LockKey,
  Eye,
  SquaresFour,
  Briefcase,
  Target,
  Tray,
  Compass,
  SealCheck,
  MagnifyingGlass,
  CaretDown,
  CircleNotch,
  Funnel,
  ShieldCheck,
  UserCircle,
  DownloadSimple,
} from "@phosphor-icons/react";
import { ROLE_LABELS } from "@/lib/auth/rbac";
import {
  card,
  input,
  label,
  muted,
  pill,
  secondaryButton,
  errorBox,
  TONES,
} from "../../ui";
import { useReason } from "../ReasonDialog";
import AccessManager from "./AccessManager";

const CATEGORY = {
  auth: { label: "Sign-in", icon: SignIn, tone: "indigo" },
  people: { label: "People", icon: UsersThree, tone: "blue" },
  permissions: { label: "Access", icon: LockKey, tone: "rose" },
  activity: { label: "Activity views", icon: Eye, tone: "slate" },
  apps: { label: "Apps", icon: SquaresFour, tone: "teal" },
  careers: { label: "Careers", icon: Briefcase, tone: "violet" },
  prospects: { label: "Prospects", icon: Target, tone: "orange" },
  leads: { label: "Leads", icon: Tray, tone: "blue" },
  documents: { label: "Documents", icon: SealCheck, tone: "teal" },
  navigation: { label: "Pages opened", icon: Compass, tone: "slate" },
};
const OUTCOME = {
  success: null,
  denied:
    "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20",
  failed:
    "bg-red-50 text-red-700 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/20",
};

const time = new Intl.DateTimeFormat("en-IN", {
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});
const day = new Intl.DateTimeFormat("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});
const full = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "medium",
  timeZone: "Asia/Kolkata",
});

function Row({ r }) {
  const [open, setOpen] = useState(false);
  const c = CATEGORY[r.category] ?? CATEGORY.navigation;
  const Icon = c.icon;
  const hasMore =
    r._level === "full" &&
    (Object.keys(r.details ?? {}).length || r.ip_address || r.user_agent);
  return (
    <li className="flex gap-3 px-4 py-3">
      <span
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${TONES[c.tone]}`}
      >
        <Icon size={16} weight="duotone" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <p className="text-sm font-semibold">{r.summary}</p>
          {OUTCOME[r.outcome] && (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ring-1 ring-inset ${OUTCOME[r.outcome]}`}
            >
              {r.outcome}
            </span>
          )}
        </div>
        <p className={`mt-0.5 ${muted}`}>
          <time
            dateTime={r.occurred_at}
            title={full.format(new Date(r.occurred_at))}
          >
            {time.format(new Date(r.occurred_at))}
          </time>
          {" · "}
          {r.actor_name ?? "Unknown / not signed in"}
          {r.actor_role && ` (${ROLE_LABELS[r.actor_role] || r.actor_role})`}
          {" · "}
          {c.label}
        </p>
        {r.reason && (
          <p className="mt-1 text-xs">
            <span className="font-semibold">Why: </span>
            {r.reason}
            {r.reason_source === "system" && (
              <span className={muted}> (recorded automatically)</span>
            )}
          </p>
        )}
        {hasMore ? (
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold underline-offset-2 hover:underline"
            aria-expanded={open}
          >
            <CaretDown
              size={12}
              className={
                open
                  ? "rotate-180 transition-transform"
                  : "transition-transform"
              }
              aria-hidden="true"
            />
            {open ? "Hide details" : "Details"}
          </button>
        ) : null}
        {open && (
          <dl className="mt-2 grid gap-x-4 gap-y-1 rounded-lg bg-black/[0.03] p-3 text-xs sm:grid-cols-[8rem_1fr] dark:bg-white/[0.04]">
            {r.target_label && (
              <>
                <dt className={muted}>Target</dt>
                <dd>
                  {r.target_type}: {r.target_label}
                </dd>
              </>
            )}
            <dt className={muted}>Exact time</dt>
            <dd>{full.format(new Date(r.occurred_at))}</dd>
            {r.ip_address && (
              <>
                <dt className={muted}>IP address</dt>
                <dd className="font-mono">{r.ip_address}</dd>
              </>
            )}
            {r.user_agent && (
              <>
                <dt className={muted}>Device</dt>
                <dd className="break-words">{r.user_agent}</dd>
              </>
            )}
            {Object.keys(r.details ?? {}).length > 0 && (
              <>
                <dt className={muted}>Details</dt>
                <dd>
                  <pre className="overflow-x-auto font-mono text-[11px] whitespace-pre-wrap">
                    {JSON.stringify(r.details, null, 2)}
                  </pre>
                </dd>
              </>
            )}
            {r.hash && (
              <>
                <dt className={muted}>Record seal</dt>
                <dd
                  className="font-mono text-[11px] break-all"
                  title="SHA-256, linked to the previous entry"
                >
                  {r.hash.slice(0, 24)}…
                </dd>
              </>
            )}
          </dl>
        )}
      </div>
    </li>
  );
}

export default function ActivityClient({
  me,
  people,
  staff,
  seesOthers,
  canManage,
  isSuper,
  initialTab,
}) {
  const [tab, setTab] = useState(
    initialTab === "team" && !seesOthers ? "mine" : initialTab
  );
  const [filters, setFilters] = useState({
    person: "",
    category: "",
    outcome: "",
    from: "",
    to: "",
    q: "",
  });
  const [reason, setReason] = useState("");
  const [rows, setRows] = useState([]);
  const [next, setNext] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reasonDialog, askReason] = useReason();

  const load = useCallback(
    async (more = false, why = reason) => {
      if (tab === "access") return;
      setBusy(true);
      setError("");
      const p = new URLSearchParams();
      if (tab === "mine") p.set("person", me.id);
      else {
        if (filters.person) p.set("person", filters.person);
        p.set("reason", why);
      }
      for (const k of ["category", "outcome", "from", "to", "q"])
        if (filters[k]) p.set(k, filters[k]);
      if (more && next) p.set("before", String(next));
      const res = await fetch(`/api/portal/activity?${p}`);
      const data = await res.json().catch(() => ({}));
      setBusy(false);
      if (!res.ok) {
        setError(data.error || "Couldn't load activity.");
        if (!more) setRows([]);
        return;
      }
      setRows((prev) => (more ? [...prev, ...data.rows] : data.rows));
      setNext(data.nextBefore);
    },
    [tab, filters, reason, me.id, next]
  );

  // Team activity asks once why you're looking; that reason is recorded.
  useEffect(() => {
    if (tab !== "team" || reason) return;
    let live = true;
    askReason({
      title: "Why are you viewing team activity?",
      detail:
        "Your reason and what you look at are recorded in the activity log.",
      confirm: "View activity",
      placeholder: "For example: monthly access review",
    }).then((why) => {
      if (!live) return;
      if (why) setReason(why);
      else setTab("mine");
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ask once per visit to the tab
  }, [tab, reason]);

  useEffect(() => {
    if (tab === "mine" || (tab === "team" && reason)) {
      const t = setTimeout(() => load(false), filters.q ? 300 : 0);
      return () => clearTimeout(t);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reload when the view or filters change
  }, [tab, reason, filters]);

  const grouped = useMemo(() => {
    const out = [];
    for (const r of rows) {
      const d = day.format(new Date(r.occurred_at));
      if (!out.length || out.at(-1).day !== d) out.push({ day: d, rows: [] });
      out.at(-1).rows.push(r);
    }
    return out;
  }, [rows]);

  const tabs = [
    ["mine", "My activity", UserCircle],
    seesOthers && ["team", "Team activity", UsersThree],
    canManage && ["access", "Who can see what", ShieldCheck],
  ].filter(Boolean);

  const set = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="space-y-5">
      {reasonDialog}
      <div
        role="tablist"
        aria-label="Activity views"
        className="inline-flex flex-wrap gap-1 rounded-xl border border-[var(--color-border,#e1e3e1)] bg-[var(--color-bg-card,#fff)] p-1 dark:border-[var(--color-border,#1e1e1e)] dark:bg-[var(--color-bg-card,#141414)]"
      >
        {tabs.map(([id, text, Icon]) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            onClick={() => {
              setRows([]);
              setNext(null);
              setTab(id);
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${tab === id ? "bg-black/[0.06] dark:bg-white/10" : "hover:bg-black/[0.04] dark:hover:bg-white/5"}`}
          >
            <Icon
              size={16}
              weight={tab === id ? "duotone" : "regular"}
              aria-hidden="true"
            />
            {text}
          </button>
        ))}
      </div>

      {tab === "access" ? (
        <AccessManager me={me} staff={staff} isSuper={isSuper} />
      ) : (
        <>
          {tab === "team" && reason && (
            <p className={`flex flex-wrap items-center gap-2 ${muted}`}>
              <Eye size={14} aria-hidden="true" /> Viewing because:{" "}
              <span className="font-semibold text-[var(--color-text-primary,#1c1c1c)] dark:text-white">
                {reason}
              </span>
              <button
                type="button"
                className="underline"
                onClick={() => setReason("")}
              >
                Change
              </button>
            </p>
          )}
          <div
            className={`grid gap-3 p-4 md:grid-cols-[1.4fr_repeat(5,minmax(0,1fr))] ${card}`}
          >
            <label className="relative block">
              <span className="sr-only">Search</span>
              <MagnifyingGlass
                size={16}
                className="pointer-events-none absolute top-3.5 left-3 opacity-50"
                aria-hidden="true"
              />
              <input
                className={`${input} pl-9`}
                placeholder="Search what happened, who or what"
                value={filters.q}
                onChange={set("q")}
              />
            </label>
            {tab === "team" ? (
              <label className="block">
                <span className="sr-only">Person</span>
                <select
                  className={input}
                  value={filters.person}
                  onChange={set("person")}
                >
                  <option value="">Everyone I can see</option>
                  {people.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} · {ROLE_LABELS[p.role] || p.role}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <span className="hidden md:block" />
            )}
            <label className="block">
              <span className="sr-only">Area</span>
              <select
                className={input}
                value={filters.category}
                onChange={set("category")}
              >
                <option value="">All areas</option>
                {Object.entries(CATEGORY).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="sr-only">Outcome</span>
              <select
                className={input}
                value={filters.outcome}
                onChange={set("outcome")}
              >
                <option value="">All outcomes</option>
                <option value="success">Succeeded</option>
                <option value="denied">Denied</option>
                <option value="failed">Failed</option>
              </select>
            </label>
            <label className="block">
              <span className={`${label} sr-only`}>From</span>
              <input
                type="date"
                className={input}
                value={filters.from}
                onChange={set("from")}
                aria-label="From date"
              />
            </label>
            <label className="block">
              <span className={`${label} sr-only`}>To</span>
              <input
                type="date"
                className={input}
                value={filters.to}
                onChange={set("to")}
                aria-label="To date"
              />
            </label>
          </div>

          <div className="flex justify-end">
            <a
              className={secondaryButton}
              href={`/api/portal/activity/export?${new URLSearchParams(
                Object.fromEntries(
                  Object.entries({
                    scope: tab,
                    ...filters,
                    person: tab === "team" ? filters.person : "",
                    reason: tab === "team" ? reason : "",
                  }).filter(([, v]) => v)
                )
              )}`}
              download
            >
              <DownloadSimple size={16} aria-hidden="true" />
              Download CSV
            </a>
          </div>

          {error && (
            <p className={errorBox} role="alert">
              {error}
            </p>
          )}

          {grouped.length === 0 && !busy && !error ? (
            <div
              className={`${card} flex flex-col items-center gap-2 p-10 text-center`}
            >
              <Funnel
                size={28}
                weight="duotone"
                className="opacity-50"
                aria-hidden="true"
              />
              <p className={muted}>No activity matches these filters.</p>
            </div>
          ) : (
            grouped.map((g) => (
              <section key={g.day} aria-label={g.day} className="space-y-2">
                <h2 className="flex items-center gap-2 text-xs font-bold tracking-wide uppercase">
                  {g.day} <span className={pill}>{g.rows.length}</span>
                </h2>
                <ul
                  className={`divide-y divide-[var(--color-border,#e1e3e1)] dark:divide-[var(--color-border,#1e1e1e)] ${card}`}
                >
                  {g.rows.map((r) => (
                    <Row key={r.id} r={r} />
                  ))}
                </ul>
              </section>
            ))
          )}

          <div className="flex justify-center">
            {busy ? (
              <CircleNotch
                size={20}
                className="animate-spin opacity-60"
                aria-label="Loading"
              />
            ) : next ? (
              <button
                type="button"
                className={secondaryButton}
                onClick={() => load(true)}
              >
                Load older activity
              </button>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}
