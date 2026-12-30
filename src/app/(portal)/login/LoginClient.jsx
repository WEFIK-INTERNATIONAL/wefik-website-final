"use client";

import React, { useEffect, useRef, useState } from "react";
import { sendJson } from "../ui";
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
  const [forgot, setForgot] = useState(false); // the "forgot password" view
  const [resetSent, setResetSent] = useState(false);
  const passwordRef = useRef(null);
  const emailRef = useRef(null);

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

  const showForgot = (on) => {
    setForgot(on);
    setResetSent(false);
    if (status === "error") setStatus("idle");
    if (status !== "locked") setMessage("");
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    setMessage("");
    const { ok, data } = await sendJson("/api/portal/forgot", "POST", {
      email: email.trim(),
    });
    if (!ok) return fail(data.error || "Could not send the link. Try again.");
    setStatus("idle");
    setResetSent(true);
  };

  const busy = status === "loading" || status === "success";
  const cardClass = `wa-card${shake ? " is-shaking" : ""}`;

  const button = (idleLabel, ready, busyLabel = "Checking") => (
    <button
      type="submit"
      className="wa-btn"
      data-busy={busy}
      disabled={busy || (status === "locked" && !forgot) || !ready}
    >
      {busy && <Spinner />}
      <span>
        {status === "success" ? "Signing you in" : busy ? busyLabel : idleLabel}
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
            {forgot ? "Reset your password" : "Sign in to WEFIK Workspace"}
          </h1>
          <p className="wa-sub">
            {forgot
              ? "We'll email you a link to choose a new one."
              : "For the WEFIK team only."}
          </p>
        </div>

        {!configured ? (
          <div className="wa-msg bad" role="alert">
            <AlertIcon />
            <span>Sign-in is not set up yet. Contact the WEFIK admin.</span>
          </div>
        ) : forgot ? (
          <form onSubmit={handleForgot} noValidate>
            {resetSent ? (
              <div className="wa-msg ok" role="status">
                <span>
                  If {email.trim()} has an account, a reset link is on its way
                  from info@wefik.in. It works for one hour. Check your spam
                  folder too.
                </span>
              </div>
            ) : (
              <>
                <AuthField
                  id="forgot-email"
                  label="Work email"
                  type="email"
                  value={email}
                  onChange={edit(setEmail)}
                  placeholder="name@wefik.in"
                  autoComplete="username"
                  inputMode="email"
                  maxLength={254}
                  required
                  disabled={busy}
                />
                {message && (
                  <div className="wa-msg bad" role="alert">
                    <AlertIcon />
                    <span>{message}</span>
                  </div>
                )}
                {button("Email me a link", Boolean(email.trim()), "Sending")}
              </>
            )}
            <p className="wa-foot">
              <button
                type="button"
                className="wa-link"
                onClick={() => showForgot(false)}
              >
                Back to sign in
              </button>
              <br />
              No email? Ask the WEFIK admin to reset your password.
            </p>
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
            {button("Sign in", Boolean(email.trim() && password))}

            <p className="wa-foot">
              <button
                type="button"
                className="wa-link"
                onClick={() => showForgot(true)}
              >
                Forgot your password?
              </button>
              <br />
              Sign-ins and actions in the workspace are recorded for security.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
