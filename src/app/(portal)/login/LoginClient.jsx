"use client";

import React, { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { SUPER_ADMIN_EMAIL } from "@/lib/auth/rbac";
import {
  validatePassword,
  PASSWORD_MIN,
  PASSWORD_MAX,
} from "@/lib/auth/password";
import { AuthLogo, AuthField, AlertIcon, Spinner, formatWait } from "./AuthKit";

// After a successful sign-in, load the next page fresh rather than through
// the client router: a router-cached "/portal -> /login" redirect from before
// the sign-in would otherwise send the person straight back here.
function go(path) {
  window.location.assign(path);
}

export default function LoginClient({ configured }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading | error | locked | success
  const [message, setMessage] = useState("");
  const [shake, setShake] = useState(false);
  const [lock, setLock] = useState({ left: 0, total: 0 });
  const [resetSent, setResetSent] = useState(false);
  const [isRecovery, setIsRecovery] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const passwordRef = useRef(null);
  const emailRef = useRef(null);

  const isSuperAdminEmail = email.trim().toLowerCase() === SUPER_ADMIN_EMAIL;

  // Email recovery exists only for the super admin, the one address with an
  // inbox. The link from that email lands here with ?reset=true.
  useEffect(() => {
    if (!configured) return;
    const params = new URLSearchParams(window.location.search);
    const linkError = params.get("error_description");
    const timer = linkError
      ? setTimeout(() => {
          setStatus("error");
          setMessage("This reset link is invalid or has expired.");
        }, 0)
      : null;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setIsRecovery(true);
    });
    if (params.get("reset") === "true" && !linkError) {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session) setIsRecovery(true);
      });
    }
    return () => {
      if (timer) clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [configured]);

  // Lockout countdown, one tick a second.
  useEffect(() => {
    if (status !== "locked") return;
    const t = setInterval(() => {
      setLock((l) => {
        if (l.left <= 1) {
          clearInterval(t);
          setStatus("idle");
          setMessage("");
          return { left: 0, total: 0 };
        }
        return { ...l, left: l.left - 1 };
      });
    }, 1000);
    return () => clearInterval(t);
  }, [status]);

  const fail = (text) => {
    setStatus("error");
    setMessage(text);
    setShake(false);
    requestAnimationFrame(() => setShake(true));
  };

  // Typing again clears the wrong-password state.
  const edit = (setter) => (v) => {
    setter(v);
    if (status === "error") {
      setStatus("idle");
      setMessage("");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (
      !configured ||
      status === "loading" ||
      status === "locked" ||
      status === "success"
    )
      return;
    setStatus("loading");
    setMessage("");
    setShown(false);
    try {
      const res = await fetch("/api/portal/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 429) {
        const secs = Number(res.headers.get("Retry-After")) || 900;
        setPassword("");
        setLock({ left: secs, total: secs });
        setStatus("locked");
        setMessage(
          "Too many wrong attempts. Sign-in is paused for this account."
        );
        return;
      }
      if (!res.ok) {
        setPassword("");
        fail(data.error || "Sign-in failed. Try again.");
        setTimeout(() => passwordRef.current?.focus(), 50);
        return;
      }
      setStatus("success");
      setMessage("");
      go(data.mustChangePassword ? "/portal/password" : "/portal");
    } catch {
      fail("Network error. Check your connection and try again.");
    }
  };

  const handleSuperAdminReset = async () => {
    try {
      await supabase.auth.resetPasswordForEmail(SUPER_ADMIN_EMAIL, {
        redirectTo: `${window.location.origin}/login?reset=true`,
      });
    } catch {
      // Same message either way.
    }
    setResetSent(true);
  };

  const handleSetPassword = async (e) => {
    e.preventDefault();
    const problem = validatePassword(newPassword, SUPER_ADMIN_EMAIL);
    if (problem) return fail(problem);
    if (newPassword !== confirmPassword)
      return fail("The passwords don't match.");
    setStatus("loading");
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return fail("Could not save the password. Try again.");
    setStatus("success");
    go("/portal");
  };

  const busy = status === "loading" || status === "success";
  const cardClass = `wa-card${shake ? " is-shaking" : ""}`;

  const button = (idleLabel, ready = true) => (
    <button
      type="submit"
      className="wa-btn"
      data-busy={busy}
      disabled={busy || status === "locked" || !ready}
    >
      {busy && <Spinner />}
      <span>
        {status === "success"
          ? "Signing you in"
          : busy
            ? "Checking"
            : idleLabel}
      </span>
    </button>
  );

  return (
    <div className="wa-wrap">
      <div
        className={cardClass}
        onAnimationEnd={(e) => {
          if (e.animationName === "wa-shake") setShake(false);
        }}
      >
        <AuthLogo />
        <div className="wa-head">
          <h1 className="wa-title">
            {isRecovery ? "Set a new password" : "Sign in to WEFIK Workspace"}
          </h1>
          <p className="wa-sub">
            {isRecovery
              ? "Choose a new password for the admin account."
              : "For the WEFIK team only."}
          </p>
        </div>

        {!configured ? (
          <div className="wa-msg bad" role="alert">
            <AlertIcon />
            <span>Sign-in is not set up yet. Contact the WEFIK admin.</span>
          </div>
        ) : isRecovery ? (
          <form onSubmit={handleSetPassword} noValidate>
            <AuthField
              id="new-password"
              label="New password"
              type="password"
              value={newPassword}
              onChange={edit(setNewPassword)}
              shown={shown}
              onToggleShown={() => setShown((v) => !v)}
              autoComplete="new-password"
              minLength={PASSWORD_MIN}
              maxLength={PASSWORD_MAX}
              required
            />
            <AuthField
              id="confirm-password"
              label="Confirm password"
              type="password"
              value={confirmPassword}
              onChange={edit(setConfirmPassword)}
              shown={shown}
              autoComplete="new-password"
              maxLength={PASSWORD_MAX}
              required
            />
            {message && (
              <div className="wa-msg bad" role="alert">
                <AlertIcon />
                <span>{message}</span>
              </div>
            )}
            {button("Save password", Boolean(newPassword && confirmPassword))}
          </form>
        ) : (
          <form onSubmit={handleLogin} noValidate>
            <AuthField
              id="login-email"
              label="Work email"
              type="email"
              inputRef={emailRef}
              value={email}
              onChange={edit(setEmail)}
              placeholder="name@wefik.in"
              autoComplete="username"
              inputMode="email"
              maxLength={254}
              required
              disabled={busy}
            />
            <AuthField
              id="login-password"
              label="Password"
              type="password"
              inputRef={passwordRef}
              value={password}
              onChange={edit(setPassword)}
              bad={status === "error"}
              shown={shown}
              onToggleShown={() => setShown((v) => !v)}
              autoComplete="current-password"
              maxLength={200}
              required
              disabled={busy}
            />

            {message && (
              <div className="wa-msg bad" role="alert">
                <AlertIcon />
                <span>
                  {message}
                  {status === "locked" && (
                    <>
                      {" "}
                      You can try again in <b>{formatWait(lock.left)}</b>, or
                      ask the WEFIK admin.
                    </>
                  )}
                </span>
              </div>
            )}
            {resetSent && (
              <div className="wa-msg ok" role="status">
                <span>A reset link is on its way to {SUPER_ADMIN_EMAIL}.</span>
              </div>
            )}

            {button("Sign in", Boolean(email.trim() && password))}

            <p className="wa-foot">
              Forgot your password? Ask the WEFIK admin to reset it.
              <br />
              Sign-ins and actions in the workspace are recorded for security.
              {isSuperAdminEmail && !resetSent && (
                <>
                  <br />
                  <button
                    type="button"
                    className="wa-link"
                    onClick={handleSuperAdminReset}
                  >
                    Email me a reset link
                  </button>
                </>
              )}
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
