"use client";

import React, { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { SUPER_ADMIN_EMAIL } from "@/lib/auth/rbac";
import { validatePassword, PASSWORD_MIN, PASSWORD_MAX } from "@/lib/auth/password";
import WeFuGuard from "./WeFuGuard";
import {
  AuthScene,
  AuthField,
  MailIcon,
  LockIcon,
  AlertIcon,
  CheckIcon,
  Dots,
  LockRing,
} from "./AuthKit";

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
  const [focus, setFocus] = useState(null);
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
    if (!configured || status === "loading" || status === "locked" || status === "success") return;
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
        setMessage("Too many wrong attempts. Sign-in is paused for this account.");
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
      setTimeout(() => go(data.mustChangePassword ? "/portal/password" : "/portal"), 900);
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
    if (newPassword !== confirmPassword) return fail("The passwords don't match.");
    setStatus("loading");
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return fail("Could not save the password. Try again.");
    setStatus("success");
    setTimeout(() => go("/portal"), 900);
  };

  // What the robot is doing.
  let mood = "idle";
  if (status === "success") mood = "success";
  else if (status === "locked") mood = "locked";
  else if (status === "loading") mood = "loading";
  else if (status === "error") mood = "error";
  else if (focus === "password") mood = shown ? "peek" : "password";
  else if (focus === "email") mood = "email";
  const look = focus === "email" ? Math.min(email.length, 28) / 14 - 1 : 0;

  const busy = status === "loading" || status === "success";
  const cardClass = `wa-card${shake ? " is-shaking" : ""}${status === "success" ? " is-leaving" : ""}`;

  const button = (idleLabel, ready = true) => (
    <button
      type="submit"
      className="wa-btn"
      disabled={busy || status === "locked" || !ready}
      aria-live="polite"
    >
      {status === "loading" ? (
        <>
          <span>Checking</span>
          <Dots />
        </>
      ) : status === "success" ? (
        <>
          <CheckIcon />
          <span>Welcome in</span>
        </>
      ) : status === "locked" ? (
        <span>Locked for now</span>
      ) : (
        <>
          <span>{idleLabel}</span>
          <svg className="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </>
      )}
    </button>
  );

  return (
    <>
      <AuthScene />
      <div className="wa-wrap">
        <div
          className={cardClass}
          data-status={status}
          onAnimationEnd={(e) => {
            if (e.animationName === "wa-shake") setShake(false);
          }}
        >
          <div className="wa-beam" aria-hidden="true" />
          <WeFuGuard mood={mood} look={look} />

          <div className="wa-head">
            <div className="wa-kicker">
              <i aria-hidden="true" /> WEFIK Workspace
            </div>
            <h1 className="wa-title">
              {isRecovery ? (
                <>Set a <span>new password</span></>
              ) : (
                <>Welcome <span>back</span></>
              )}
            </h1>
            <p className="wa-sub">
              {isRecovery ? "Choose a new password for the admin account." : "For the WEFIK team only."}
            </p>
          </div>

          {!configured ? (
            <div className="wa-msg bad" role="alert">
              <AlertIcon />
              <span>Sign-in is not set up yet. Contact the WEFIK admin.</span>
            </div>
          ) : isRecovery ? (
            <form onSubmit={handleSetPassword} className="wa-stagger" noValidate>
              <AuthField
                id="new-password"
                label="New password"
                type="password"
                icon={<LockIcon className="wa-icon" aria-hidden="true" />}
                value={newPassword}
                onChange={edit(setNewPassword)}
                shown={shown}
                onToggleShown={() => setShown((v) => !v)}
                onFocus={() => setFocus("password")}
                onBlur={() => setFocus(null)}
                autoComplete="new-password"
                minLength={PASSWORD_MIN}
                maxLength={PASSWORD_MAX}
                required
              />
              <AuthField
                id="confirm-password"
                label="Confirm password"
                type="password"
                icon={<LockIcon className="wa-icon" aria-hidden="true" />}
                value={confirmPassword}
                onChange={edit(setConfirmPassword)}
                shown={shown}
                onFocus={() => setFocus("password")}
                onBlur={() => setFocus(null)}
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
            <form onSubmit={handleLogin} className="wa-stagger" noValidate>
              <AuthField
                id="login-email"
                label="Work email"
                type="email"
                inputRef={emailRef}
                icon={<MailIcon className="wa-icon" aria-hidden="true" />}
                value={email}
                onChange={edit(setEmail)}
                onFocus={() => setFocus("email")}
                onBlur={() => setFocus(null)}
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
                icon={<LockIcon className="wa-icon" aria-hidden="true" />}
                value={password}
                onChange={edit(setPassword)}
                bad={status === "error"}
                shown={shown}
                onToggleShown={() => setShown((v) => !v)}
                onFocus={() => setFocus("password")}
                onBlur={() => setFocus(null)}
                placeholder="••••••••••"
                autoComplete="current-password"
                maxLength={200}
                required
                disabled={busy}
              />

              {message && (
                <div className="wa-msg bad" role="alert">
                  {status === "locked" ? <LockRing seconds={lock.left} total={lock.total} /> : <AlertIcon />}
                  <span>
                    {message}
                    {status === "locked" && (
                      <>
                        {" "}Try again when the timer ends, or ask the WEFIK admin.
                      </>
                    )}
                  </span>
                </div>
              )}
              {resetSent && (
                <div className="wa-msg ok" role="status">
                  <CheckIcon />
                  <span>A reset link is on its way to {SUPER_ADMIN_EMAIL}.</span>
                </div>
              )}

              <div>{button("Sign in", Boolean(email.trim() && password))}</div>

              <p className="wa-foot">
                Forgot your password? Ask the WEFIK admin to reset it.
                {isSuperAdminEmail && !resetSent && (
                  <>
                    <br />
                    <button type="button" className="wa-link" onClick={handleSuperAdminReset}>
                      Email me a reset link
                    </button>
                  </>
                )}
              </p>
            </form>
          )}

          <div className="wa-secure" aria-hidden="true">
            <span><i />Encrypted</span>
            <span><i />Attempt-limited</span>
            <span><i />Audited</span>
          </div>
        </div>
      </div>
    </>
  );
}
