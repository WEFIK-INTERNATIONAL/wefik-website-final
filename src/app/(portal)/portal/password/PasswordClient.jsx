"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, AlertCircle, Loader2, ArrowLeft } from "lucide-react";
import { validatePassword, PASSWORD_MIN, PASSWORD_MAX } from "@/lib/auth/password";
import { label, input, primaryButton, errorBox, muted, sendJson } from "../../ui";

export default function PasswordClient({ email, mustChange }) {
  const router = useRouter();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const problem = validatePassword(next, email);
    if (problem) return setError(problem);
    if (next !== confirm) return setError("The new passwords don't match.");

    setSaving(true);
    const { ok, data } = await sendJson("/api/portal/password", "POST", {
      currentPassword: current,
      newPassword: next,
    });
    setSaving(false);
    if (!ok) {
      setError(data.error || "Could not save the password.");
      return;
    }
    router.replace("/portal");
    router.refresh();
  };

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-[var(--color-border,#dde8c0)] bg-[var(--color-bg-card,#ffffff)] p-8 shadow-xl dark:border-[var(--color-border,#1e1e1e)] dark:bg-[var(--color-bg-card,#141414)]">
        {!mustChange && (
          <Link
            href="/portal"
            className="mb-4 inline-flex items-center gap-1.5 text-xs text-[var(--color-text-muted,#5a6e3a)] hover:text-[var(--color-accent,#51731a)] dark:text-[var(--color-text-muted,#c8ccd4)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Workspace</span>
          </Link>
        )}
        <div className="mb-6 text-center">
          <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-accent-subtle,#d4f07a)] text-[var(--color-accent,#51731a)] dark:bg-[var(--color-accent-subtle,#1e2e08)] dark:text-[var(--color-accent,#a3e635)]">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            {mustChange ? "Set your own password" : "Change password"}
          </h1>
          <p className={`mt-1 ${muted}`}>
            {mustChange
              ? "You signed in with a temporary password. Choose your own to continue."
              : "Signed in as " + email}
          </p>
        </div>

        {error && (
          <div role="alert" className={`mb-5 ${errorBox}`}>
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          {/* Lets password managers save the new password against the right account. */}
          <input type="hidden" name="username" autoComplete="username" value={email} readOnly />
          <div>
            <label htmlFor="current-password" className={label}>
              {mustChange ? "Temporary password" : "Current password"}
            </label>
            <input
              id="current-password"
              type="password"
              required
              autoComplete="current-password"
              maxLength={200}
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              className={input}
            />
          </div>
          <div>
            <label htmlFor="new-password" className={label}>
              New password
            </label>
            <input
              id="new-password"
              type="password"
              required
              minLength={PASSWORD_MIN}
              maxLength={PASSWORD_MAX}
              autoComplete="new-password"
              aria-describedby="new-password-hint"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              className={input}
            />
            <p id="new-password-hint" className="mt-1.5 text-[11px] text-[var(--color-text-muted,#5a6e3a)] dark:text-[var(--color-text-muted,#c8ccd4)]">
              At least {PASSWORD_MIN} characters. A short sentence works well.
            </p>
          </div>
          <div>
            <label htmlFor="confirm-password" className={label}>
              Confirm new password
            </label>
            <input
              id="confirm-password"
              type="password"
              required
              minLength={PASSWORD_MIN}
              maxLength={PASSWORD_MAX}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={input}
            />
          </div>
          <button
            type="submit"
            disabled={saving || !current || !next || !confirm}
            className={`mt-2 w-full ${primaryButton}`}
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <span>Save password</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
