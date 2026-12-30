"use client";

import { useEffect } from "react";
import { WarningCircle, ArrowClockwise } from "@phosphor-icons/react";
import { card, muted, secondaryButton } from "../ui";

// A portal page failed: say so plainly (never a "not found"), and offer a retry.
export default function PortalError({ error, reset }) {
  useEffect(() => {
    console.error("[portal]", error);
  }, [error]);
  return (
    <div
      className={`${card} mx-auto flex max-w-lg flex-col items-center gap-3 p-10 text-center`}
      role="alert"
    >
      <WarningCircle size={32} weight="duotone" className="text-amber-600" />
      <h1 className="text-lg font-semibold">This page couldn&apos;t load</h1>
      <p className={muted}>
        Something went wrong on our side. Try again; if it keeps happening, tell
        the WEFIK admin.
      </p>
      {error?.digest && (
        <p className={`font-mono ${muted}`}>Reference: {error.digest}</p>
      )}
      <button type="button" className={secondaryButton} onClick={() => reset()}>
        <ArrowClockwise size={16} /> Try again
      </button>
    </div>
  );
}
