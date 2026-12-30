"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "@phosphor-icons/react";

/** Works without JavaScript too: it is a plain form that reloads the page. */
export default function VerifyForm({ number, code }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const submit = (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const query = new URLSearchParams({ n: data.get("n").trim() });
    if (data.get("c").trim()) query.set("c", data.get("c").trim());
    start(() => router.push(`/verify?${query}`, { scroll: false }));
  };
  return (
    <form className="vf-form" action="/verify" onSubmit={submit}>
      <div>
        <label htmlFor="vf-n">Document number</label>
        <input
          id="vf-n"
          name="n"
          required
          minLength={5}
          maxLength={60}
          defaultValue={number}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck="false"
        />
      </div>
      <div>
        <label htmlFor="vf-c">Security code</label>
        <input
          id="vf-c"
          name="c"
          maxLength={12}
          defaultValue={code}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck="false"
        />
      </div>
      <button type="submit" disabled={busy}>
        {busy ? "Checking…" : "Verify"}
        {!busy && <ArrowRight size={18} weight="bold" aria-hidden="true" />}
      </button>
    </form>
  );
}
