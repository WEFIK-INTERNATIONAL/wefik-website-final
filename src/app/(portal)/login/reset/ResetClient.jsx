"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  validatePassword,
  PASSWORD_MIN,
  PASSWORD_MAX,
} from "@/lib/auth/password";
import { AuthLogo, AuthField, AlertIcon, Spinner } from "../AuthKit";
import { sendJson } from "../../ui";

const NO_LINK =
  "This reset link is incomplete. Ask for a new one from the sign-in page.";

export default function ResetClient() {
  const [link, setLink] = useState(null); // { email, token } from the address
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [shown, setShown] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading | done | dead
  const [error, setError] = useState("");

  const read = useRef(false);

  useEffect(() => {
    // Once only: the code is gone from the address after the first read.
    if (read.current) return;
    read.current = true;
    const params = new URLSearchParams(window.location.hash.slice(1));
    const found = {
      email: params.get("email") || "",
      token: params.get("token") || "",
    };
    // Take the code out of the address bar and the browser history.
    window.history.replaceState(null, "", window.location.pathname);
    setTimeout(() => {
      setLink(found);
      if (!found.email || !found.token) {
        setStatus("dead");
        setError(NO_LINK);
      }
    }, 0);
  }, []);

  // Typing again clears the message.
  const edit = (setter) => (v) => {
    setter(v);
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (status === "loading") return;
    const problem = validatePassword(password, link.email);
    if (problem) return setError(problem);
    if (password !== confirm) return setError("The passwords don't match.");
    setStatus("loading");
    setError("");
    setShown(false);
    const { ok, data } = await sendJson("/api/portal/reset", "POST", {
      ...link,
      newPassword: password,
    });
    if (ok) return setStatus("done");
    setError(data.error || "Could not save the password. Try again.");
    setStatus(data.badLink ? "dead" : "idle");
  };

  const busy = status === "loading";
  const open = status === "idle" || busy;

  return (
    <div className="wa-wrap">
      <div className="wa-card">
        <AuthLogo />
        <div className="wa-head">
          <h1 className="wa-title">
            {status === "done" ? "Password changed" : "Choose a new password"}
          </h1>
          <p className="wa-sub">
            {status === "done"
              ? "Sign in with your new password. You've been signed out on every device."
              : link?.email
                ? `For ${link.email}`
                : "For your WEFIK Workspace account."}
          </p>
        </div>

        {error && (
          <div className="wa-msg bad" role="alert">
            <AlertIcon />
            <span>{error}</span>
          </div>
        )}

        {open && (
          <form onSubmit={submit} noValidate>
            {/* Lets password managers save it for the right account. */}
            <input
              type="hidden"
              name="username"
              autoComplete="username"
              value={link?.email || ""}
              readOnly
            />
            <AuthField
              id="new-password"
              label="New password"
              type="password"
              value={password}
              onChange={edit(setPassword)}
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
              <li data-ok={password.length >= PASSWORD_MIN}>
                At least {PASSWORD_MIN} characters
              </li>
              <li data-ok={password.length > 0 && password === confirm}>
                Both passwords match
              </li>
            </ul>
            <button
              type="submit"
              className="wa-btn"
              data-busy={busy}
              disabled={busy || !link || !password || !confirm}
            >
              {busy && <Spinner />}
              <span>{busy ? "Saving" : "Save password"}</span>
            </button>
          </form>
        )}

        <p className="wa-foot">
          <a className="wa-link" href="/login">
            {status === "done" ? "Sign in" : "Back to sign in"}
          </a>
        </p>
      </div>
    </div>
  );
}
