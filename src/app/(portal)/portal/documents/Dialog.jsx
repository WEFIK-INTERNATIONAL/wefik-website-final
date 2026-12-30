"use client";

import { useEffect, useRef } from "react";
import { X } from "@phosphor-icons/react";
import { card } from "../../ui";

/** A modal window. The browser's own dialog keeps focus inside and closes on Escape. */
export default function Dialog({ title, onClose, wide = false, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el.open) el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="doc-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => e.target === ref.current && onClose()}
      className={`m-auto max-h-[92dvh] w-[calc(100%-2rem)] overflow-y-auto p-0 text-[var(--color-text-primary,#1c1c1c)] backdrop:bg-black/50 dark:text-white ${wide ? "max-w-2xl" : "max-w-lg"} ${card}`}
    >
      <div className="space-y-5 p-6">
        <div className="flex items-start justify-between gap-4">
          <h2
            id="doc-dialog-title"
            className="text-lg font-bold tracking-tight"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mt-1 -mr-1 rounded-lg p-2 hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
