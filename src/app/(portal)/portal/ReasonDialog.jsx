"use client";

import { useEffect, useRef, useState } from "react";
import { NotePencil } from "@phosphor-icons/react";
import {
  card,
  input,
  label,
  muted,
  primaryButton,
  secondaryButton,
} from "../ui";

/**
 * Asks for a short reason before a sensitive action. The reason is stored in
 * the activity log. Usage:
 *   const [reasonDialog, askReason] = useReason();
 *   const why = await askReason({ title: "Suspend Asha?", confirm: "Suspend" });
 *   if (!why) return; // cancelled
 *   ...render {reasonDialog} somewhere in the component.
 */
export function useReason() {
  const [req, setReq] = useState(null);
  const ask = (opts) => new Promise((resolve) => setReq({ ...opts, resolve }));
  const close = (value) => {
    req?.resolve(value);
    setReq(null);
  };
  return [
    req ? <ReasonDialog key="reason" {...req} onDone={close} /> : null,
    ask,
  ];
}

function ReasonDialog({
  title,
  detail,
  confirm = "Confirm",
  danger = false,
  placeholder,
  onDone,
}) {
  const [text, setText] = useState("");
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.focus();
    const onKey = (e) => e.key === "Escape" && onDone(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onDone]);
  const ok = text.trim().length >= 3;
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
      onClick={() => onDone(null)}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="reason-title"
        className={`w-full max-w-md space-y-4 p-6 ${card}`}
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          if (ok) onDone(text.trim());
        }}
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-white/5 dark:text-slate-200">
            <NotePencil size={18} weight="duotone" aria-hidden="true" />
          </span>
          <div>
            <h2 id="reason-title" className="text-base font-bold">
              {title}
            </h2>
            {detail && <p className={`mt-1 ${muted}`}>{detail}</p>}
          </div>
        </div>
        <div>
          <label htmlFor="reason-text" className={label}>
            Reason (kept in the activity log)
          </label>
          <textarea
            id="reason-text"
            ref={ref}
            rows={3}
            maxLength={1000}
            className={input}
            placeholder={placeholder ?? "Why is this needed?"}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className={secondaryButton}
            onClick={() => onDone(null)}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!ok}
            className={
              danger
                ? primaryButton
                    .replace(/bg-\[var\(--color-accent[^\]]*\]\)/, "bg-red-600")
                    .replace(/hover:bg-\[[^\]]*\]/, "hover:bg-red-700")
                : primaryButton
            }
          >
            {confirm}
          </button>
        </div>
      </form>
    </div>
  );
}
