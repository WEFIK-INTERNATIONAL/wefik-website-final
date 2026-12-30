"use client";

import { useState } from "react";
import { FileText, CircleNotch as Loader2 } from "@phosphor-icons/react";
import {
  card,
  muted,
  input,
  primaryButton,
  secondaryButton,
  errorBox,
} from "../../ui";

const when = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});
const kb = (n) => (n ? `${Math.max(1, Math.round(n / 1024))} KB` : "");

export default function ApplicantCard({ app, canManage, statuses }) {
  const [status, setStatus] = useState(app.status || "new");
  const [notes, setNotes] = useState(app.notes || "");
  const [saved, setSaved] = useState({
    status: app.status || "new",
    notes: app.notes || "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dirty = status !== saved.status || notes.trim() !== saved.notes;
  const hasResume = Boolean(app.resume?.publicId || app.resumeUrl);

  async function save(next = {}) {
    setBusy(true);
    setError("");
    const body = { status, notes, ...next };
    try {
      const res = await fetch(
        `/api/portal/careers/${encodeURIComponent(app._id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save.");
      setStatus(data.status);
      setNotes(data.notes);
      setSaved({ status: data.status, notes: data.notes });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className={`${card} p-5`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-bold">{app.fullName}</h3>
          <p className={muted}>
            {app.jobTitle} · applied{" "}
            {app.appliedAt ? when.format(new Date(app.appliedAt)) : "—"}
            {app.source ? ` · ${app.source}` : ""}
          </p>
          <p className="mt-1 text-xs">
            <a href={`mailto:${app.email}`} className="underline">
              {app.email}
            </a>
            {app.phone && (
              <>
                {" · "}
                <a href={`tel:${app.phone}`}>{app.phone}</a>
              </>
            )}
            {app.portfolioUrl && (
              <>
                {" · "}
                <a
                  href={app.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="underline"
                >
                  Portfolio / LinkedIn
                </a>
              </>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {hasResume ? (
            <a
              href={`/portal/careers/${encodeURIComponent(app._id)}/resume`}
              target="_blank"
              rel="noopener noreferrer"
              className={secondaryButton}
            >
              <FileText className="h-3.5 w-3.5" />
              Resume
              {app.resume?.format
                ? ` (${app.resume.format.toUpperCase()}${app.resume.bytes ? `, ${kb(app.resume.bytes)}` : ""})`
                : " (link)"}
            </a>
          ) : (
            <span className={muted}>No resume</span>
          )}
          {canManage && status === "new" && (
            <button
              type="button"
              className={primaryButton}
              disabled={busy}
              onClick={() => save({ status: "shortlisted" })}
            >
              Shortlist
            </button>
          )}
        </div>
      </div>

      <details className="mt-3">
        <summary className="cursor-pointer text-xs font-semibold">
          Cover letter
        </summary>
        <p className="mt-2 text-xs whitespace-pre-line">{app.message}</p>
      </details>

      <div className="mt-4 grid gap-3 md:grid-cols-[200px_1fr_auto] md:items-start">
        <label className="text-xs font-semibold">
          Status
          <select
            className={`${input} mt-1`}
            value={status}
            disabled={!canManage || busy}
            onChange={(e) => setStatus(e.target.value)}
          >
            {statuses.map((s) => (
              <option key={s.value} value={s.value}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold">
          HR notes
          <textarea
            className={`${input} mt-1`}
            rows={2}
            maxLength={5000}
            value={notes}
            disabled={!canManage || busy}
            placeholder={
              canManage ? "Interview notes, next steps..." : "No notes"
            }
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>
        {canManage && (
          <button
            type="button"
            className={`${primaryButton} md:mt-5`}
            disabled={!dirty || busy}
            onClick={() => save()}
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            {dirty ? "Save" : "Saved"}
          </button>
        )}
      </div>
      {error && (
        <p className={`${errorBox} mt-3`} role="alert">
          {error}
        </p>
      )}

      {app.history?.length > 0 && (
        <details className="mt-3">
          <summary className={`cursor-pointer ${muted}`}>
            History ({app.history.length})
          </summary>
          <ul className={`mt-2 space-y-1 ${muted}`}>
            {app.history.map((h, i) => (
              <li key={i}>
                {h.at ? when.format(new Date(h.at)) : ""} · {h.by} · {h.change}
              </li>
            ))}
          </ul>
        </details>
      )}
    </article>
  );
}
