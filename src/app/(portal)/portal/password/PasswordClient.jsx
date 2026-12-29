"use client";

import React, { useState } from "react";
import {
  validatePassword,
  PASSWORD_MIN,
  PASSWORD_MAX,
} from "@/lib/auth/password";
import { AuthLogo, AuthField, AlertIcon, Spinner } from "../../login/AuthKit";
import { sendJson } from "../../ui";

export default function PasswordClient({ email, mustChange }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [shown, setShown] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading | error | success
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);

  const fail = (text) => {
    setStatus("error");
    setError(text);
    setShake(false);
    requestAnimationFrame(() => setShake(true));
  };
  const edit = (setter) => (v) => {
    setter(v);
    if (status === "error") {
      setStatus("idle");
      setError("");
    }
  };

  // Live hints for the new password.
  const longEnough = next.length >= PASSWORD_MIN;
  const matches = next.length > 0 && next === confirm;

  const submit = async (e) => {
    e.preventDefault();
    if (status === "loading" || status === "success") return;
    const problem = validatePassword(next, email);
    if (problem) return fail(problem);
    if (next !== confirm) return fail("The new passwords don't match.");

    setStatus("loading");
    setShown(false);
    const { ok, data } = await sendJson("/api/portal/password", "POST", {
      currentPassword: current,
      newPassword: next,
    });
    if (!ok) return fail(data.error || "Could not save the password.");
    setStatus("success");
    // A fresh page load, so nothing cached from the old session is reused.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load is the point here
    window.location.assign("/portal");
  };

  const busy = status === "loading" || status === "success";
  const ready = current && next && confirm;

  return (
    <>
      <div className="wa-wrap">
        <div
          className={`wa-card${shake ? " is-shaking" : ""}`}
          onAnimationEnd={(e) => {
            if (e.animationName === "wa-shake") setShake(false);
          }}
        >
          <AuthLogo />
          <div className="wa-head">
            <h1 className="wa-title">
              {mustChange ? "Choose your password" : "Change password"}
            </h1>
            <p className="wa-sub">
              {mustChange
                ? "You signed in with a temporary password. Choose your own to continue."
                : `Signed in as ${email}`}
            </p>
          </div>

          <form onSubmit={submit} noValidate>
            {/* Lets password managers save the new password for the right account. */}
            <input
              type="hidden"
              name="username"
              autoComplete="username"
              value={email}
              readOnly
            />
            <AuthField
              id="current-password"
              label={mustChange ? "Temporary password" : "Current password"}
              type="password"
              value={current}
              onChange={edit(setCurrent)}
              bad={status === "error" && /current/i.test(error)}
              shown={shown}
              onToggleShown={() => setShown((v) => !v)}
              autoComplete="current-password"
              maxLength={200}
              disabled={busy}
            />
            <AuthField
              id="new-password"
              label="New password"
              type="password"
              value={next}
              onChange={edit(setNext)}
              shown={shown}
              onToggleShown={() => setShown((v) => !v)}
              autoComplete="new-password"
              maxLength={PASSWORD_MAX}
              aria-describedby="pw-hints"
              disabled={busy}
            />
            <AuthField
              id="confirm-password"
              label="Confirm new password"
              type="password"
              value={confirm}
              onChange={edit(setConfirm)}
              shown={shown}
              autoComplete="new-password"
              maxLength={PASSWORD_MAX}
              disabled={busy}
            />

            <ul id="pw-hints" className="wa-hints">
              <li data-ok={longEnough}>At least {PASSWORD_MIN} characters</li>
              <li data-ok={matches}>Both new passwords match</li>
            </ul>

            {error && (
              <div className="wa-msg bad" role="alert">
                <AlertIcon />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="wa-btn"
              data-busy={busy}
              disabled={busy || !ready}
            >
              {busy && <Spinner />}
              <span>
                {status === "success"
                  ? "Saved, opening Workspace"
                  : busy
                    ? "Saving"
                    : "Save password"}
              </span>
            </button>

            {!mustChange && (
              <p className="wa-foot">
                <a href="/portal" className="wa-link">
                  Back to Workspace
                </a>
              </p>
            )}
          </form>
        </div>
      </div>
    </>
  );
}
