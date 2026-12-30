"use client";

import { useEffect, useMemo, useState } from "react";
import {
  MagnifyingGlass,
  Rows,
  Kanban,
  X,
  Star,
  FileText,
  EnvelopeSimple,
  Phone,
  LinkSimple,
  Archive,
  ArrowCounterClockwise,
  Trash,
  Tag,
  CircleNotch,
  Funnel,
  CheckSquare,
  UserCircleMinus,
  Gear,
  UserPlus,
} from "@phosphor-icons/react";
import {
  card,
  input,
  label,
  muted,
  pill,
  primaryButton,
  secondaryButton,
  dangerButton,
  ghostButton,
  errorBox,
  sectionTitle,
  sendJson,
  TONES,
} from "../../ui";
import { useReason } from "../ReasonDialog";
import {
  REJECT_REASONS,
  reasonTitle,
  averageRating,
  filterApps,
} from "@/lib/careers/model";

// Toolbar dropdowns size to their content instead of filling the row.
const sel = `${input.replace("w-full ", "")} w-auto pr-8`;

const STAGE_TONE = {
  new: "slate",
  shortlisted: "blue",
  interviewing: "violet",
  offered: "amber",
  hired: "teal",
  rejected: "rose",
  withdrawn: "slate",
};
const when = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeZone: "Asia/Kolkata",
});
const whenFull = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});
const initials = (n = "") =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "?";

function StageBadge({ status, statuses }) {
  const s = status ?? "new";
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${TONES[STAGE_TONE[s]]}`}
    >
      {statuses.find((x) => x.value === s)?.title ?? s}
    </span>
  );
}

function Stars({ value, onRate, size = 14, label: aria }) {
  const v = Math.round(value ?? 0);
  return (
    <span
      className="inline-flex items-center gap-0.5"
      role={onRate ? "radiogroup" : undefined}
      aria-label={aria}
    >
      {[1, 2, 3, 4, 5].map((n) =>
        onRate ? (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={v === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onClick={() => onRate(v === n ? 0 : n)}
            className="rounded p-0.5 transition-transform hover:scale-110"
          >
            <Star
              size={size + 4}
              weight={n <= v ? "fill" : "regular"}
              className={n <= v ? "text-amber-500" : "opacity-40"}
            />
          </button>
        ) : (
          <Star
            key={n}
            size={size}
            weight={n <= v ? "fill" : "regular"}
            className={n <= v ? "text-amber-500" : "opacity-25"}
            aria-hidden="true"
          />
        )
      )}
    </span>
  );
}

/** Asks for the rejection reason, an optional note, and whether to email. */
function useReject() {
  const [req, setReq] = useState(null);
  const ask = (opts) => new Promise((resolve) => setReq({ ...opts, resolve }));
  const done = (v) => {
    req?.resolve(v);
    setReq(null);
  };
  const dialog = req ? (
    <RejectDialog key="reject" {...req} onDone={done} />
  ) : null;
  return [dialog, ask];
}

function RejectDialog({ count = 1, name, onDone }) {
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [email, setEmail] = useState(false);
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onDone(null);
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onDone]);
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      onClick={() => onDone(null)}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="reject-title"
        className={`w-full max-w-md space-y-4 p-6 ${card}`}
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          if (reason) onDone({ reason, note: note.trim(), email });
        }}
      >
        <h2 id="reject-title" className="text-base font-semibold">
          {count > 1 ? `Reject ${count} candidates` : `Reject ${name}`}
        </h2>
        <div>
          <label htmlFor="rj-reason" className={label}>
            Reason (internal)
          </label>
          <select
            id="rj-reason"
            className={input}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
            autoFocus
          >
            <option value="">Choose a reason</option>
            {REJECT_REASONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="rj-note" className={label}>
            Note (optional, private)
          </label>
          <textarea
            id="rj-note"
            rows={2}
            maxLength={1000}
            className={input}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
        <label className="flex items-start gap-2.5 rounded-lg bg-black/[0.03] p-3 text-[13px] dark:bg-white/[0.04]">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 accent-[var(--color-accent,#3f5c10)]"
            checked={email}
            onChange={(e) => setEmail(e.target.checked)}
          />
          <span>
            Send a polite rejection email from info@wefik.in
            <span className={`block ${muted}`}>
              The reason is never included. Off unless you tick it.
            </span>
          </span>
        </label>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className={secondaryButton}
            onClick={() => onDone(null)}
          >
            Cancel
          </button>
          <button type="submit" className={dangerButton} disabled={!reason}>
            Reject
          </button>
        </div>
      </form>
    </div>
  );
}

function TagManager({ tags, onDone }) {
  const [text, setText] = useState(tags.join(", "));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const list = text
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const { ok, data } = await sendJson("/api/portal/careers/tags", "PUT", {
      tags: list,
    });
    setBusy(false);
    if (!ok) return setError(data.error || "Couldn't save.");
    onDone(data.tags);
  };
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      onClick={() => onDone(null)}
    >
      <form
        className={`w-full max-w-md space-y-4 p-6 ${card}`}
        onClick={(e) => e.stopPropagation()}
        onSubmit={save}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tags-title"
      >
        <h2 id="tags-title" className="text-base font-semibold">
          Candidate tags
        </h2>
        <p className={muted}>
          Separate tags with commas. Up to 30. Removing a tag here doesn&apos;t
          remove it from candidates who already have it.
        </p>
        <textarea
          rows={4}
          className={input}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Strong portfolio, Kolkata, Future role"
          autoFocus
        />
        {error && (
          <p className={errorBox} role="alert">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className={secondaryButton}
            onClick={() => onDone(null)}
          >
            Cancel
          </button>
          <button type="submit" className={primaryButton} disabled={busy}>
            {busy && <CircleNotch size={14} className="animate-spin" />} Save
            tags
          </button>
        </div>
      </form>
    </div>
  );
}

function AddCandidate({ jobs, onDone }) {
  const [f, setF] = useState({
    fullName: "",
    email: "",
    phone: "",
    jobSlug: jobs[0]?.slug ?? "",
    source: "LinkedIn",
    portfolioUrl: "",
    resumeUrl: "",
    appliedAt: "",
    notes: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const save = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const { ok, data } = await sendJson("/api/portal/careers", "POST", f);
    setBusy(false);
    if (!ok) return setError(data.error || "Couldn't add.");
    onDone(data.app);
  };
  const field = (k, text, props = {}) => (
    <div>
      <label htmlFor={`ac-${k}`} className={label}>
        {text}
      </label>
      <input
        id={`ac-${k}`}
        className={input}
        value={f[k]}
        onChange={set(k)}
        {...props}
      />
    </div>
  );
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-[2px]"
      onClick={() => onDone(null)}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="ac-title"
        className={`w-full max-w-lg space-y-4 p-6 ${card}`}
        onClick={(e) => e.stopPropagation()}
        onSubmit={save}
      >
        <div>
          <h2 id="ac-title" className="text-base font-semibold">
            Add a candidate
          </h2>
          <p className={muted}>
            For people who applied on LinkedIn, by email or another way. Website
            applications arrive here automatically.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {field("fullName", "Full name", {
            required: true,
            minLength: 2,
            maxLength: 100,
            autoFocus: true,
          })}
          {field("email", "Email", {
            required: true,
            type: "email",
            maxLength: 254,
          })}
          {field("phone", "Phone (optional)", { maxLength: 30 })}
          <div>
            <label htmlFor="ac-source" className={label}>
              Applied via
            </label>
            <select
              id="ac-source"
              className={input}
              value={f.source}
              onChange={set("source")}
            >
              {CANDIDATE_SOURCES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ac-job" className={label}>
              Role
            </label>
            <select
              id="ac-job"
              className={input}
              value={f.jobSlug}
              onChange={set("jobSlug")}
            >
              {jobs.map((j) => (
                <option key={j.slug} value={j.slug}>
                  {j.title}
                  {j.isOpen ? "" : " (closed)"}
                </option>
              ))}
              <option value="">General application</option>
            </select>
          </div>
          {field("appliedAt", "Applied on (optional)", { type: "date" })}
          {field("portfolioUrl", "LinkedIn / portfolio link (optional)", {
            type: "url",
            placeholder: "https://linkedin.com/in/…",
          })}
          {field("resumeUrl", "Resume link (optional)", {
            type: "url",
            placeholder: "https://…",
          })}
        </div>
        <div>
          <label htmlFor="ac-notes" className={label}>
            Notes (optional)
          </label>
          <textarea
            id="ac-notes"
            rows={2}
            maxLength={5000}
            className={input}
            value={f.notes}
            onChange={set("notes")}
          />
        </div>
        {error && (
          <p className={errorBox} role="alert">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className={secondaryButton}
            onClick={() => onDone(null)}
          >
            Cancel
          </button>
          <button type="submit" className={primaryButton} disabled={busy}>
            {busy && <CircleNotch size={14} className="animate-spin" />} Add
            candidate
          </button>
        </div>
      </form>
    </div>
  );
}

function Panel({
  app,
  me,
  statuses,
  tags,
  canManage,
  canDelete,
  onChange,
  onDelete,
  onClose,
  askReject,
  askReason,
}) {
  const [notes, setNotes] = useState(app.notes ?? "");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const myRating =
    (app.ratings ?? []).find((r) => r.byId === me.id)?.score ?? 0;
  const avg = averageRating(app.ratings);
  const hasResume = Boolean(app.resume?.publicId || app.resumeUrl);

  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose]);

  const send = async (key, body) => {
    setBusy(key);
    setError("");
    const r = await onChange(app._id, body);
    setBusy("");
    if (r?.error) setError(r.error);
    return r;
  };
  const setStage = async (status) => {
    if (status === app.status) return;
    if (status === "rejected") {
      const rj = await askReject({ name: app.fullName });
      if (!rj) return;
      return send("stage", { status, reject: rj });
    }
    return send("stage", { status });
  };
  const del = async () => {
    const reason = await askReason({
      title: `Permanently delete ${app.fullName}?`,
      detail:
        "Removes the application and the resume file for good. This can't be undone.",
      confirm: "Delete permanently",
      danger: true,
      placeholder: "For example: candidate asked us to delete their data",
    });
    if (!reason) return;
    setBusy("delete");
    const r = await onDelete(app._id, reason);
    setBusy("");
    if (r?.error) setError(r.error);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-xl flex-col bg-[var(--color-bg-card,#fff)] shadow-2xl dark:bg-[var(--color-bg-card,#141414)]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cand-name"
      >
        <header className="flex items-start gap-3 border-b border-black/[0.07] p-5 dark:border-white/[0.07]">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-black/[0.06] text-sm font-semibold dark:bg-white/10">
            {initials(app.fullName)}
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id="cand-name"
              className="truncate text-lg font-semibold tracking-tight"
            >
              {app.fullName}
            </h2>
            <p className={muted}>
              {app.jobTitle} · applied{" "}
              {app.appliedAt ? when.format(new Date(app.appliedAt)) : "—"}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StageBadge status={app.status} statuses={statuses} />
              {app.archived && <span className={pill}>Archived</span>}
              {avg != null && (
                <span className="inline-flex items-center gap-1 text-xs">
                  <Stars value={avg} />{" "}
                  <span className={muted}>
                    {avg} · {app.ratings.length}
                  </span>
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={ghostButton}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <section className="grid gap-2 text-[13px]">
            <a
              href={`mailto:${app.email}`}
              className="inline-flex items-center gap-2 hover:underline"
            >
              <EnvelopeSimple size={16} className="opacity-60" /> {app.email}
            </a>
            {app.phone && (
              <a
                href={`tel:${app.phone}`}
                className="inline-flex items-center gap-2 hover:underline"
              >
                <Phone size={16} className="opacity-60" /> {app.phone}
              </a>
            )}
            {app.portfolioUrl && (
              <a
                href={app.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex items-center gap-2 hover:underline"
              >
                <LinkSimple size={16} className="opacity-60" /> Portfolio /
                LinkedIn
              </a>
            )}
            {hasResume ? (
              <a
                href={`/portal/careers/${encodeURIComponent(app._id)}/resume`}
                target="_blank"
                rel="noopener noreferrer"
                className={`${secondaryButton} mt-1 w-fit`}
              >
                <FileText size={16} /> Open resume
                {app.resume?.format && (
                  <span className={muted}>
                    ({app.resume.format.toUpperCase()})
                  </span>
                )}
              </a>
            ) : (
              <span className={muted}>No resume attached</span>
            )}
          </section>

          {canManage && (
            <section className="space-y-3">
              <h3 className={sectionTitle}>Stage</h3>
              <div className="flex flex-wrap gap-1.5">
                {statuses.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    disabled={Boolean(busy)}
                    onClick={() => setStage(s.value)}
                    aria-pressed={(app.status ?? "new") === s.value}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ring-1 transition ring-inset ${
                      (app.status ?? "new") === s.value
                        ? TONES[STAGE_TONE[s.value]]
                        : "ring-black/10 hover:bg-black/[0.04] dark:ring-white/10 dark:hover:bg-white/5"
                    }`}
                  >
                    {s.title}
                  </button>
                ))}
              </div>
              {app.status === "rejected" && app.rejectReason && (
                <p className={muted}>
                  Rejected: <b>{reasonTitle(app.rejectReason)}</b>
                  {app.rejectNote ? ` — ${app.rejectNote}` : ""}
                </p>
              )}
            </section>
          )}

          <section className="space-y-2">
            <h3 className={sectionTitle}>Your rating</h3>
            {canManage ? (
              <Stars
                value={myRating}
                onRate={(n) => send("rate", { rating: n })}
                label="Your rating"
              />
            ) : (
              <Stars value={avg} />
            )}
            {(app.ratings ?? []).length > 0 && (
              <ul className={`space-y-0.5 ${muted}`}>
                {app.ratings.map((r) => (
                  <li key={r.byId}>
                    {r.by}: {r.score}/5
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="space-y-2">
            <h3 className={sectionTitle}>Tags</h3>
            {tags.length === 0 ? (
              <p className={muted}>
                No tags set up yet
                {canManage ? "; an admin can add them with Manage tags." : "."}
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {tags.map((t) => {
                  const on = (app.tags ?? []).includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      disabled={!canManage || Boolean(busy)}
                      aria-pressed={on}
                      onClick={() =>
                        send("tags", {
                          tags: on
                            ? app.tags.filter((x) => x !== t)
                            : [...(app.tags ?? []), t],
                        })
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ring-1 transition ring-inset ${
                        on
                          ? "bg-[var(--color-text-primary,#1c1c1c)] text-white ring-transparent dark:bg-white dark:text-black"
                          : "ring-black/10 hover:bg-black/[0.04] dark:ring-white/10"
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="space-y-2">
            <h3 className={sectionTitle}>HR notes</h3>
            <textarea
              rows={4}
              maxLength={5000}
              className={input}
              value={notes}
              disabled={!canManage}
              placeholder={
                canManage ? "Interview notes, next steps…" : "No notes"
              }
              onChange={(e) => setNotes(e.target.value)}
            />
            {canManage && notes.trim() !== (app.notes ?? "") && (
              <button
                type="button"
                className={primaryButton}
                disabled={Boolean(busy)}
                onClick={() => send("notes", { notes })}
              >
                {busy === "notes" && (
                  <CircleNotch size={14} className="animate-spin" />
                )}{" "}
                Save notes
              </button>
            )}
          </section>

          {app.message && (
            <section className="space-y-2">
              <h3 className={sectionTitle}>Cover letter</h3>
              <p className="text-[13px] leading-relaxed whitespace-pre-line">
                {app.message}
              </p>
            </section>
          )}

          {(app.history ?? []).length > 0 && (
            <section className="space-y-2">
              <h3 className={sectionTitle}>History</h3>
              <ol className="space-y-2 border-l border-black/10 pl-4 dark:border-white/10">
                {[...app.history].reverse().map((h, i) => (
                  <li key={i} className="text-[13px]">
                    <span className="font-medium">{h.change}</span>
                    <span className={`block ${muted}`}>
                      {h.by} · {h.at ? whenFull.format(new Date(h.at)) : ""}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {error && (
            <p className={errorBox} role="alert">
              {error}
            </p>
          )}
        </div>

        {(canManage || canDelete) && (
          <footer className="flex flex-wrap items-center gap-2 border-t border-black/[0.07] p-4 dark:border-white/[0.07]">
            {canManage && (
              <button
                type="button"
                className={secondaryButton}
                disabled={Boolean(busy)}
                onClick={() => send("archive", { archived: !app.archived })}
              >
                {app.archived ? (
                  <ArrowCounterClockwise size={16} />
                ) : (
                  <Archive size={16} />
                )}
                {app.archived ? "Restore" : "Archive"}
              </button>
            )}
            {canManage && app.status !== "rejected" && (
              <button
                type="button"
                className={secondaryButton}
                disabled={Boolean(busy)}
                onClick={() => setStage("rejected")}
              >
                <UserCircleMinus size={16} /> Reject
              </button>
            )}
            <span className="flex-1" />
            {canDelete && (
              <button
                type="button"
                className={`${ghostButton} text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-500/10`}
                disabled={Boolean(busy)}
                onClick={del}
              >
                {busy === "delete" ? (
                  <CircleNotch size={16} className="animate-spin" />
                ) : (
                  <Trash size={16} />
                )}{" "}
                Delete
              </button>
            )}
          </footer>
        )}
      </aside>
    </div>
  );
}

export default function CareersClient({
  initialApps,
  jobs,
  initialTags,
  statuses,
  me,
  canManage,
  canDelete,
  canManageTags,
}) {
  const [apps, setApps] = useState(initialApps);
  const [tags, setTags] = useState(initialTags);
  const [f, setF] = useState({
    q: "",
    job: "",
    status: "",
    tag: "",
    minRating: 0,
    archived: false,
  });
  const [view, setView] = useState("list");
  const [selected, setSelected] = useState(new Set());
  const [openId, setOpenId] = useState(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const [editingTags, setEditingTags] = useState(false);
  const [adding, setAdding] = useState(false);
  const [rejectDialog, askReject] = useReject();
  const [reasonDialog, askReason] = useReason();
  const [dragId, setDragId] = useState(null);

  const shown = useMemo(() => filterApps(apps, f), [apps, f]);
  const open = apps.find((a) => a._id === openId) ?? null;
  const stageCounts = useMemo(() => {
    const live = filterApps(apps, { ...f, status: "" });
    return Object.fromEntries(
      statuses.map((s) => [
        s.value,
        live.filter((a) => (a.status ?? "new") === s.value).length,
      ])
    );
  }, [apps, f, statuses]);

  const flash = (text, bad = false) => {
    setNotice({ text, bad });
    setTimeout(() => setNotice(null), 4000);
  };
  const merge = (list) =>
    setApps((prev) => prev.map((a) => list.find((x) => x._id === a._id) ?? a));

  const change = async (id, body) => {
    const { ok, data } = await sendJson(
      `/api/portal/careers/${encodeURIComponent(id)}`,
      "PATCH",
      body
    );
    if (!ok) return { error: data.error || "Couldn't save." };
    merge([data.app]);
    return { ok: true };
  };
  const remove = async (id, reason) => {
    const { ok, data } = await sendJson(
      `/api/portal/careers/${encodeURIComponent(id)}`,
      "DELETE",
      { reason }
    );
    if (!ok) return { error: data.error || "Couldn't delete." };
    setApps((prev) => prev.filter((a) => a._id !== id));
    setOpenId(null);
    flash("Candidate deleted permanently.");
    return { ok: true };
  };
  const bulk = async (changeBody) => {
    const ids = [...selected];
    if (!ids.length) return;
    setBulkBusy(true);
    const { ok, data } = await sendJson("/api/portal/careers/bulk", "POST", {
      ids,
      change: changeBody,
    });
    setBulkBusy(false);
    if (data.apps) merge(data.apps);
    if (!ok)
      flash(
        `${data.done ?? 0} updated, ${data.failed?.length ?? ids.length} failed: ${data.failed?.[0]?.error ?? data.error ?? ""}`,
        true
      );
    else flash(`${data.done} candidate${data.done === 1 ? "" : "s"} updated.`);
    setSelected(new Set());
  };
  const bulkStage = async (status) => {
    if (!status) return;
    if (status === "rejected") {
      const rj = await askReject({ count: selected.size });
      if (!rj) return;
      return bulk({ status, reject: rj });
    }
    return bulk({ status });
  };
  const moveTo = async (id, status) => {
    const a = apps.find((x) => x._id === id);
    if (!a || (a.status ?? "new") === status) return;
    let body = { status };
    if (status === "rejected") {
      const rj = await askReject({ name: a.fullName });
      if (!rj) return;
      body = { status, reject: rj };
    }
    const r = await change(id, body);
    if (r.error) flash(r.error, true);
  };
  const toggle = (id) =>
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const allShownSelected =
    shown.length > 0 && shown.every((a) => selected.has(a._id));
  const set = (k) => (e) =>
    setF((x) => ({
      ...x,
      [k]: k === "minRating" ? Number(e.target.value) : e.target.value,
    }));

  return (
    <div className="space-y-5">
      {rejectDialog}
      {reasonDialog}
      {adding && (
        <AddCandidate
          jobs={jobs}
          onDone={(app) => {
            setAdding(false);
            if (app) {
              setApps((prev) => [app, ...prev]);
              flash(`${app.fullName} added.`);
            }
          }}
        />
      )}
      {editingTags && (
        <TagManager
          tags={tags}
          onDone={(t) => {
            if (t) {
              setTags(t);
              flash("Tags saved.");
            }
            setEditingTags(false);
          }}
        />
      )}

      {/* Roles */}
      <div className="flex gap-3 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setF((x) => ({ ...x, job: "" }))}
          className={`${card} min-w-44 shrink-0 p-4 text-left transition ${!f.job ? "ring-2 ring-black/15 dark:ring-white/25" : "hover:border-black/15"}`}
        >
          <p className={muted}>All roles</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {apps.filter((a) => !a.archived).length}
          </p>
        </button>
        {jobs.map((j) => (
          <button
            key={j.slug}
            type="button"
            onClick={() =>
              setF((x) => ({ ...x, job: x.job === j.slug ? "" : j.slug }))
            }
            className={`${card} min-w-56 shrink-0 p-4 text-left transition ${f.job === j.slug ? "ring-2 ring-black/15 dark:ring-white/25" : "hover:border-black/15"}`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="line-clamp-1 text-[13px] font-semibold">
                {j.title}
              </p>
              <span
                className={`h-2 w-2 shrink-0 translate-y-1.5 rounded-full ${j.isOpen ? "bg-emerald-500" : "bg-black/20 dark:bg-white/20"}`}
                title={j.isOpen ? "Open" : "Closed"}
              />
            </div>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {j.total}
            </p>
            <p className={muted}>
              {j.fresh} new · {j.shortlisted} in progress
            </p>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className={`flex flex-wrap items-center gap-2 p-2 ${card}`}>
        <label className="relative min-w-52 flex-1">
          <span className="sr-only">Search candidates</span>
          <MagnifyingGlass
            size={16}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 opacity-45"
          />
          <input
            className={`${input} border-transparent pl-9 shadow-none`}
            placeholder="Search name, email or phone"
            value={f.q}
            onChange={set("q")}
          />
        </label>
        <select
          aria-label="Stage"
          className={sel}
          value={f.status}
          onChange={set("status")}
        >
          <option value="">All stages</option>
          {statuses.map((s) => (
            <option key={s.value} value={s.value}>
              {s.title} ({stageCounts[s.value]})
            </option>
          ))}
        </select>
        <select
          aria-label="Tag"
          className={sel}
          value={f.tag}
          onChange={set("tag")}
        >
          <option value="">All tags</option>
          {tags.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select
          aria-label="Minimum rating"
          className={sel}
          value={f.minRating}
          onChange={set("minRating")}
        >
          <option value={0}>Any rating</option>
          {[4, 3, 2].map((n) => (
            <option key={n} value={n}>
              {n}+ stars
            </option>
          ))}
        </select>
        <select
          aria-label="Archived"
          className={sel}
          value={String(f.archived)}
          onChange={(e) =>
            setF((x) => ({
              ...x,
              archived:
                e.target.value === "only" ? "only" : e.target.value === "true",
            }))
          }
        >
          <option value="false">Active</option>
          <option value="true">Active + archived</option>
          <option value="only">Archived only</option>
        </select>
        <div
          className="ml-auto flex items-center gap-1 rounded-lg bg-black/[0.04] p-0.5 dark:bg-white/[0.06]"
          role="group"
          aria-label="View"
        >
          {[
            ["list", Rows, "List"],
            ["board", Kanban, "Board"],
          ].map(([id, Icon, text]) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => setView(id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${view === id ? "bg-[var(--color-bg-card,#fff)] shadow-sm dark:bg-white/10" : "opacity-60 hover:opacity-100"}`}
            >
              <Icon size={15} /> {text}
            </button>
          ))}
        </div>
        {canManage && (
          <button
            type="button"
            className={primaryButton}
            onClick={() => setAdding(true)}
          >
            <UserPlus size={16} /> Add candidate
          </button>
        )}
        {canManageTags && (
          <button
            type="button"
            className={ghostButton}
            onClick={() => setEditingTags(true)}
          >
            <Gear size={16} /> Manage tags
          </button>
        )}
      </div>

      {/* Bulk bar */}
      {canManage && selected.size > 0 && (
        <div className="sticky top-[110px] z-20 flex flex-wrap items-center gap-2 rounded-xl bg-[var(--color-text-primary,#1c1c1c)] p-2 pl-4 text-white shadow-lg dark:bg-white dark:text-black">
          <span className="text-[13px] font-semibold">
            {selected.size} selected
          </span>
          <span className="flex-1" />
          <select
            aria-label="Move to stage"
            disabled={bulkBusy}
            className="rounded-md bg-white/10 px-2 py-1.5 text-xs font-semibold dark:bg-black/10"
            value=""
            onChange={(e) => bulkStage(e.target.value)}
          >
            <option value="">Move to stage…</option>
            {statuses.map((s) => (
              <option key={s.value} value={s.value} className="text-black">
                {s.title}
              </option>
            ))}
          </select>
          {tags.length > 0 && (
            <select
              aria-label="Add tag"
              disabled={bulkBusy}
              className="rounded-md bg-white/10 px-2 py-1.5 text-xs font-semibold dark:bg-black/10"
              value=""
              onChange={(e) =>
                e.target.value && bulk({ addTag: e.target.value })
              }
            >
              <option value="">Add tag…</option>
              {tags.map((t) => (
                <option key={t} className="text-black">
                  {t}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            disabled={bulkBusy}
            className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1.5 text-xs font-semibold hover:bg-white/20 dark:bg-black/10"
            onClick={() => bulk({ archived: f.archived !== "only" })}
          >
            <Archive size={14} />{" "}
            {f.archived === "only" ? "Restore" : "Archive"}
          </button>
          <button
            type="button"
            className="rounded-md px-2 py-1.5 text-xs font-semibold opacity-70 hover:opacity-100"
            onClick={() => setSelected(new Set())}
          >
            {bulkBusy ? (
              <CircleNotch size={14} className="animate-spin" />
            ) : (
              "Clear"
            )}
          </button>
        </div>
      )}

      {notice && (
        <p
          role="status"
          className={`fixed right-4 bottom-4 z-[80] rounded-lg px-4 py-2.5 text-[13px] font-medium shadow-lg ${notice.bad ? "bg-red-600 text-white" : "bg-[var(--color-text-primary,#1c1c1c)] text-white dark:bg-white dark:text-black"}`}
        >
          {notice.text}
        </p>
      )}

      {shown.length === 0 ? (
        <div
          className={`${card} flex flex-col items-center gap-2 p-12 text-center`}
        >
          <Funnel size={28} weight="duotone" className="opacity-40" />
          <p className="text-[13px] font-medium">
            No candidates match these filters
          </p>
          <p className={muted}>
            Try another stage or role, or include archived candidates.
          </p>
        </div>
      ) : view === "list" ? (
        <div className={`overflow-hidden ${card}`}>
          <div className="flex items-center gap-3 border-b border-black/[0.07] px-4 py-2.5 text-xs font-medium text-[var(--color-text-muted,#3b3f3c)] dark:border-white/[0.07] dark:text-[var(--color-text-muted,#c8ccd4)]">
            {canManage && (
              <input
                type="checkbox"
                aria-label="Select all shown"
                className="h-4 w-4 accent-[var(--color-accent,#3f5c10)]"
                checked={allShownSelected}
                onChange={() =>
                  setSelected(
                    allShownSelected
                      ? new Set()
                      : new Set(shown.map((a) => a._id))
                  )
                }
              />
            )}
            <span className="flex-1">
              {shown.length} candidate{shown.length === 1 ? "" : "s"}
            </span>
            <span className="hidden w-28 md:block">Stage</span>
            <span className="hidden w-24 lg:block">Rating</span>
            <span className="hidden w-24 sm:block">Applied</span>
          </div>
          <ul className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
            {shown.map((a) => (
              <li
                key={a._id}
                className={`group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03] ${selected.has(a._id) ? "bg-black/[0.03] dark:bg-white/[0.04]" : ""}`}
              >
                {canManage && (
                  <input
                    type="checkbox"
                    aria-label={`Select ${a.fullName}`}
                    className="h-4 w-4 accent-[var(--color-accent,#3f5c10)]"
                    checked={selected.has(a._id)}
                    onChange={() => toggle(a._id)}
                  />
                )}
                <button
                  type="button"
                  onClick={() => setOpenId(a._id)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/[0.06] text-xs font-semibold dark:bg-white/10">
                    {initials(a.fullName)}
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[13px] font-semibold group-hover:underline">
                        {a.fullName}
                      </span>
                      {a.archived && <span className={pill}>Archived</span>}
                    </span>
                    <span className={`block truncate ${muted}`}>
                      {a.jobTitle}
                      {(a.tags ?? []).length > 0 && ` · ${a.tags.join(", ")}`}
                    </span>
                  </span>
                </button>
                <span className="hidden w-28 md:block">
                  <StageBadge status={a.status} statuses={statuses} />
                </span>
                <span className="hidden w-24 lg:block">
                  {averageRating(a.ratings) != null ? (
                    <Stars value={averageRating(a.ratings)} size={12} />
                  ) : (
                    <span className={muted}>—</span>
                  )}
                </span>
                <span className={`hidden w-24 sm:block ${muted}`}>
                  {a.appliedAt ? when.format(new Date(a.appliedAt)) : "—"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {statuses.map((s) => {
            const col = shown.filter((a) => (a.status ?? "new") === s.value);
            return (
              <section
                key={s.value}
                aria-label={s.title}
                className={`flex w-64 shrink-0 flex-col rounded-2xl bg-black/[0.03] p-2 dark:bg-white/[0.03] ${dragId ? "outline-1 outline-black/10 outline-dashed dark:outline-white/10" : ""}`}
                onDragOver={(e) => canManage && e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = e.dataTransfer.getData("text/plain");
                  setDragId(null);
                  if (id) moveTo(id, s.value);
                }}
              >
                <h3 className="flex items-center justify-between px-2 py-1.5">
                  <StageBadge status={s.value} statuses={statuses} />
                  <span className={`${muted} tabular-nums`}>{col.length}</span>
                </h3>
                <ul className="flex min-h-16 flex-col gap-2">
                  {col.map((a) => (
                    <li
                      key={a._id}
                      draggable={canManage}
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", a._id);
                        setDragId(a._id);
                      }}
                      onDragEnd={() => setDragId(null)}
                      className={`${card} cursor-pointer p-3 transition hover:border-black/15 ${dragId === a._id ? "opacity-50" : ""}`}
                    >
                      <button
                        type="button"
                        className="block w-full text-left"
                        onClick={() => setOpenId(a._id)}
                      >
                        <span className="block truncate text-[13px] font-semibold">
                          {a.fullName}
                        </span>
                        <span className={`block truncate ${muted}`}>
                          {a.jobTitle}
                        </span>
                        <span className="mt-2 flex items-center justify-between gap-2">
                          {averageRating(a.ratings) != null ? (
                            <Stars value={averageRating(a.ratings)} size={11} />
                          ) : (
                            <span />
                          )}
                          {(a.tags ?? []).length > 0 && (
                            <span className="inline-flex items-center gap-1 text-[11px] opacity-70">
                              <Tag size={11} /> {a.tags.length}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {canManage &&
        view === "list" &&
        shown.length > 0 &&
        selected.size === 0 && (
          <p className={`flex items-center gap-1.5 ${muted}`}>
            <CheckSquare size={14} /> Tick candidates to move, tag or archive
            several at once.
          </p>
        )}

      {open && (
        <Panel
          key={open._id}
          app={open}
          me={me}
          statuses={statuses}
          tags={tags}
          canManage={canManage}
          canDelete={canDelete}
          onChange={change}
          onDelete={remove}
          onClose={() => setOpenId(null)}
          askReject={askReject}
          askReason={askReason}
        />
      )}
    </div>
  );
}
