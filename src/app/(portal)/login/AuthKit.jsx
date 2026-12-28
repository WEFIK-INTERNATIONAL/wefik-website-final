"use client";

import React, { useRef, useState } from "react";
import "./auth.css";

// Shared pieces for the sign-in and password screens.

const SPARKS = [
  [8, 14, 0],
  [22, 19, 4],
  [37, 16, 9],
  [55, 21, 2],
  [68, 15, 7],
  [81, 23, 12],
  [93, 18, 5],
];

/** The full-screen background: grid floor, drifting glow, rising sparks. */
export function AuthScene() {
  return (
    <div className="wa-scene" aria-hidden="true">
      <div className="wa-orb a" />
      <div className="wa-orb b" />
      <div className="wa-grid" />
      {SPARKS.map(([left, dur, delay]) => (
        <span
          key={left}
          className="wa-spark"
          style={{ left: `${left}%`, animationDuration: `${dur}s`, animationDelay: `${delay}s` }}
        />
      ))}
    </div>
  );
}

export function MailIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

export function LockIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="3" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
      <circle cx="12" cy="15.5" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function AlertIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5v.01" />
    </svg>
  );
}

export function CheckIcon(props) {
  return (
    <svg className="wa-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" width="18" height="18" {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export function Dots() {
  return (
    <span className="wa-dots" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

/** Eye that opens when the password is shown and closes with a slash. */
function EyeToggle({ shown, onToggle, controls }) {
  return (
    <button
      type="button"
      className="wa-eye"
      aria-pressed={shown}
      aria-controls={controls}
      aria-label={shown ? "Hide password" : "Show password"}
      title={shown ? "Hide password" : "Show password"}
      onClick={onToggle}
      onMouseDown={(e) => e.preventDefault()}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
        <circle className="pupil" cx="12" cy="12" r="3" />
        <path className="slash" d="M4 4l16 16" />
      </svg>
    </button>
  );
}

/**
 * A text or password field in the sign-in style. Pulses on each keystroke,
 * warns about Caps Lock on password fields, and (for passwords) has a
 * show / hide toggle.
 */
export function AuthField({
  id,
  label,
  icon,
  type = "text",
  value,
  onChange,
  bad = false,
  onFocus,
  onBlur,
  shown,
  onToggleShown,
  inputRef,
  ...rest
}) {
  const [tick, setTick] = useState(0);
  const [caps, setCaps] = useState(false);
  const boxRef = useRef(null);
  const isPassword = type === "password";

  const pulse = () => {
    // Restart the CSS pulse by toggling the class.
    const el = boxRef.current;
    if (!el) return;
    el.classList.remove("is-tick");
    void el.offsetWidth;
    el.classList.add("is-tick");
    setTick((n) => n + 1);
  };

  const checkCaps = (e) => {
    if (isPassword && typeof e.getModifierState === "function") {
      setCaps(e.getModifierState("CapsLock"));
    }
  };

  return (
    <div className="wa-field" data-tick={tick}>
      <label htmlFor={id}>{label}</label>
      <div ref={boxRef} className={`wa-box${bad ? " is-bad" : ""}`}>
        {icon}
        <input
          id={id}
          ref={inputRef}
          type={isPassword && shown ? "text" : type}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            pulse();
          }}
          onKeyDown={checkCaps}
          onKeyUp={checkCaps}
          onFocus={onFocus}
          onBlur={(e) => {
            setCaps(false);
            onBlur?.(e);
          }}
          aria-invalid={bad || undefined}
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          {...rest}
        />
        {isPassword && onToggleShown && (
          <EyeToggle shown={shown} onToggle={onToggleShown} controls={id} />
        )}
      </div>
      {caps && (
        <div className="wa-caps" role="status">
          <span aria-hidden="true">⇪</span> Caps Lock is on
        </div>
      )}
    </div>
  );
}

/** Countdown ring shown while sign-in is locked. */
export function LockRing({ seconds, total }) {
  const r = 14;
  const c = 2 * Math.PI * r;
  const frac = total > 0 ? seconds / total : 0;
  const m = Math.floor(seconds / 60);
  const s = String(seconds % 60).padStart(2, "0");
  return (
    <span className="wa-ring" aria-hidden="true">
      <svg viewBox="0 0 34 34">
        <circle className="track" cx="17" cy="17" r={r} />
        <circle className="bar" cx="17" cy="17" r={r} strokeDasharray={c} strokeDashoffset={c * (1 - frac)} />
      </svg>
      <b>{m}:{s}</b>
    </span>
  );
}
