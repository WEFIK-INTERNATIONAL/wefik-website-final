"use client";

import React, { useState } from "react";
import "./auth.css";

// Shared pieces for the sign-in and password screens.

/** The WEFIK logo, with the right version for light and dark mode. */
export function AuthLogo() {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
      <img
        className="wa-logo for-light"
        src="/brand/wefik-logo-horizontal-dark.svg"
        alt="WEFIK"
        width="78"
        height="28"
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
      <img
        className="wa-logo for-dark"
        src="/brand/wefik-logo-horizontal-light.svg"
        alt="WEFIK"
        width="78"
        height="28"
      />
    </>
  );
}

export function AlertIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5v.01" />
    </svg>
  );
}

export function Spinner() {
  return <span className="wa-spinner" aria-hidden="true" />;
}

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
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
        <circle cx="12" cy="12" r="3" />
        {!shown && <path d="M4 4l16 16" />}
      </svg>
    </button>
  );
}

/** A text or password field. Password fields get show/hide and a Caps Lock warning. */
export function AuthField({
  id,
  label,
  type = "text",
  value,
  onChange,
  bad = false,
  onBlur,
  shown,
  onToggleShown,
  inputRef,
  ...rest
}) {
  const [caps, setCaps] = useState(false);
  const isPassword = type === "password";
  const checkCaps = (e) => {
    if (isPassword && typeof e.getModifierState === "function") {
      setCaps(e.getModifierState("CapsLock"));
    }
  };

  return (
    <div className="wa-field">
      <label htmlFor={id}>{label}</label>
      <div className={`wa-box${bad ? " is-bad" : ""}`}>
        <input
          id={id}
          ref={inputRef}
          type={isPassword && shown ? "text" : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={checkCaps}
          onKeyUp={checkCaps}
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
        <p className="wa-caps" role="status">
          Caps Lock is on
        </p>
      )}
    </div>
  );
}

/** "14:30" style countdown. */
export function formatWait(seconds) {
  const m = Math.floor(seconds / 60);
  return `${m}:${String(seconds % 60).padStart(2, "0")}`;
}
