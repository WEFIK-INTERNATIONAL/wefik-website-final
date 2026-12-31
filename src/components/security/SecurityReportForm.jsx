"use client";

import { useRef, useState } from "react";
import { ArrowRight, Check, Paperclip, X } from "lucide-react";
import SelectField from "@/components/ui/SelectField";
import {
  VULN_TYPES,
  SEVERITIES,
  DISCLOSURE_STATES,
  MAX_EVIDENCE_BYTES,
  SECURITY_EMAIL,
} from "@/lib/security/report";

const FIELD =
  "border-border bg-bg-primary text-text-primary placeholder:text-text-subtle focus:border-accent w-full rounded-2xl border px-4 py-3.5 text-base transition-colors outline-none md:text-[15px]";
const LABEL =
  "font-accent text-text-muted mb-2 block text-[9px] font-bold tracking-[0.38em] uppercase";
const HINT = "text-text-subtle mt-1.5 text-xs";
const LEGEND =
  "font-big text-text-primary mb-1 text-xl font-black tracking-tight md:col-span-2";

function Field({ id, label, hint, children, wide = false }) {
  return (
    <div className={wide ? "md:col-span-2" : undefined}>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      {children}
      {hint && <p className={HINT}>{hint}</p>}
    </div>
  );
}

function Tick({ name, children }) {
  return (
    <label className="text-text-muted flex cursor-pointer items-start gap-3 text-sm md:col-span-2">
      <input
        type="checkbox"
        name={name}
        value="yes"
        required
        className="accent-accent mt-0.5 h-4 w-4 shrink-0"
      />
      <span>{children}</span>
    </label>
  );
}

// The vulnerability report form. Posts multipart to /api/security/report,
// which stores the report privately and emails the team.
export default function SecurityReportForm({ assets }) {
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [file, setFile] = useState(null);
  const fileInput = useRef(null);

  function pickFile(e) {
    const f = e.target.files?.[0] || null;
    if (f && f.size > MAX_EVIDENCE_BYTES) {
      setError("The evidence file is larger than 4 MB.");
      setStatus("error");
      e.target.value = "";
      return;
    }
    setFile(f);
    if (status === "error") setStatus("idle");
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (status === "sending") return;
    const form = new FormData(e.currentTarget);
    if (!file) form.delete("evidence");
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/security/report", {
        method: "POST",
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success)
        throw new Error(data.error || "Something went wrong.");
      setReference(data.reference);
      setStatus("sent");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div
        role="status"
        className="border-accent/40 bg-bg-card flex flex-col items-start gap-4 rounded-3xl border p-8"
      >
        <span className="bg-accent-bright flex h-11 w-11 items-center justify-center rounded-full text-black">
          <Check size={20} />
        </span>
        <p className="font-big text-text-primary text-2xl font-black">
          Thank you. Your report is with our team.
        </p>
        <p className="text-text-muted">
          Your reference is{" "}
          <strong className="text-text-primary font-mono">{reference}</strong>.
          We&apos;ve emailed you a copy. Please quote it in any follow-up, and
          keep the details private until we confirm the fix.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="border-border bg-bg-card grid grid-cols-1 gap-5 rounded-3xl border p-6 md:grid-cols-2 md:p-8"
    >
      <p className={LEGEND}>1. About you</p>
      <Field id="sr-name" label="Name or handle">
        <input
          id="sr-name"
          name="name"
          maxLength={100}
          autoComplete="name"
          className={FIELD}
          placeholder="Your name or alias"
        />
      </Field>
      <Field
        id="sr-email"
        label="Email *"
        hint="We only use it to talk to you about this report."
      >
        <input
          id="sr-email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          className={FIELD}
          placeholder="you@example.com"
        />
      </Field>
      <Field
        id="sr-credit"
        label="Credit me publicly as"
        hint="Leave empty to stay anonymous."
      >
        <input
          id="sr-credit"
          name="credit"
          maxLength={100}
          className={FIELD}
          placeholder="Name, handle or team"
        />
      </Field>
      <Field id="sr-profile" label="Profile link">
        <input
          id="sr-profile"
          name="profileUrl"
          type="url"
          maxLength={500}
          className={FIELD}
          placeholder="https://github.com/you"
        />
      </Field>

      <p className={`${LEGEND} mt-4`}>2. What is affected</p>
      <Field id="sr-asset" label="Product or service *">
        <SelectField
          id="sr-asset"
          name="asset"
          defaultValue="website"
          options={assets}
        />
      </Field>
      <Field id="sr-url" label="Affected URL, endpoint or version *">
        <input
          id="sr-url"
          name="assetUrl"
          required
          minLength={3}
          maxLength={500}
          className={FIELD}
          placeholder="https://www.wefik.in/… or app version"
        />
      </Field>
      <Field id="sr-type" label="Vulnerability type *">
        <SelectField
          id="sr-type"
          name="vulnType"
          defaultValue={VULN_TYPES[0]}
          options={VULN_TYPES.map((v) => ({ value: v, label: v }))}
        />
      </Field>
      <Field
        id="sr-sev"
        label="Your severity estimate *"
        hint="We make the final call after our own assessment."
      >
        <SelectField
          id="sr-sev"
          name="severity"
          defaultValue="medium"
          options={SEVERITIES.map((s) => ({
            value: s.value,
            label: `${s.label} · ${s.hint}`,
          }))}
        />
      </Field>
      <Field id="sr-cvss" label="CVSS vector or score" wide>
        <input
          id="sr-cvss"
          name="cvss"
          maxLength={200}
          className={FIELD}
          placeholder="Optional, e.g. CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:N"
        />
      </Field>

      <p className={`${LEGEND} mt-4`}>3. The details</p>
      <Field id="sr-title" label="Short title *" wide>
        <input
          id="sr-title"
          name="title"
          required
          minLength={8}
          maxLength={150}
          className={FIELD}
          placeholder="e.g. Stored XSS in the contact form message field"
        />
      </Field>
      <Field
        id="sr-desc"
        label="Description *"
        hint="What the issue is and where it lives."
        wide
      >
        <textarea
          id="sr-desc"
          name="description"
          required
          minLength={30}
          maxLength={6000}
          rows={5}
          className={FIELD}
          placeholder="Describe the vulnerability and the component it affects."
        />
      </Field>
      <Field
        id="sr-steps"
        label="Steps to reproduce *"
        hint="Numbered steps, with requests, payloads and accounts used (test accounts only)."
        wide
      >
        <textarea
          id="sr-steps"
          name="steps"
          required
          minLength={20}
          maxLength={6000}
          rows={6}
          className={`${FIELD} font-mono text-sm`}
          placeholder={"1. Go to …\n2. Send …\n3. Observe …"}
        />
      </Field>
      <Field
        id="sr-impact"
        label="Impact *"
        hint="What an attacker could realistically do."
        wide
      >
        <textarea
          id="sr-impact"
          name="impact"
          required
          minLength={10}
          maxLength={3000}
          rows={3}
          className={FIELD}
          placeholder="e.g. Read any user's invoices without logging in."
        />
      </Field>
      <Field id="sr-fix" label="Suggested fix" wide>
        <textarea
          id="sr-fix"
          name="fix"
          maxLength={3000}
          rows={3}
          className={FIELD}
          placeholder="Optional"
        />
      </Field>

      <p className={`${LEGEND} mt-4`}>4. Evidence</p>
      <Field
        id="sr-poc"
        label="Proof-of-concept link"
        hint="An unlisted video or a private gist. No public posts, please."
      >
        <input
          id="sr-poc"
          name="pocUrl"
          type="url"
          maxLength={500}
          className={FIELD}
          placeholder="https://…"
        />
      </Field>
      <Field
        id="sr-file"
        label="Attach a file"
        hint="PDF, PNG, JPG or .txt, up to 4 MB. Stored privately."
      >
        <input
          ref={fileInput}
          id="sr-file"
          name="evidence"
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.txt,application/pdf,image/png,image/jpeg,text/plain"
          onChange={pickFile}
          className="sr-only"
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className={`${FIELD} text-text-muted flex items-center gap-2 text-left`}
          >
            <Paperclip size={16} aria-hidden="true" />
            <span className="truncate">
              {file ? file.name : "Choose a file"}
            </span>
          </button>
          {file && (
            <button
              type="button"
              aria-label="Remove file"
              onClick={() => {
                setFile(null);
                fileInput.current.value = "";
              }}
              className="text-text-muted hover:text-text-primary p-2"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </Field>
      <Field id="sr-disc" label="Has anyone else seen this? *" wide>
        <SelectField
          id="sr-disc"
          name="disclosure"
          defaultValue="private"
          options={DISCLOSURE_STATES}
        />
      </Field>

      <p className={`${LEGEND} mt-4`}>5. Confirmations</p>
      <Tick name="agreePolicy">
        I have read and agree to this vulnerability disclosure policy, including
        the scope and rules of engagement.
      </Tick>
      <Tick name="agreeConduct">
        I tested only my own accounts or test data, did not access, change or
        keep other people&apos;s data beyond what was needed to show the issue,
        and did not disrupt any service.
      </Tick>
      <Tick name="agreeConfidential">
        I will keep this report confidential until WEFIK confirms a fix or 90
        days have passed, whichever comes first, unless we agree otherwise.
      </Tick>

      {/* Spam trap: hidden from people, filled in by bots. */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="flex flex-col gap-3 md:col-span-2 md:flex-row md:items-center md:justify-between">
        <p className="text-text-muted text-sm" aria-live="polite">
          {status === "error" ? (
            <span className="text-red-600 dark:text-red-400">
              {error} You can also email{" "}
              <a href={`mailto:${SECURITY_EMAIL}`} className="underline">
                {SECURITY_EMAIL}
              </a>
              .
            </span>
          ) : (
            "We acknowledge every report within 3 business days."
          )}
        </p>
        <button
          type="submit"
          disabled={status === "sending"}
          className="group bg-accent text-bg-primary inline-flex h-13 shrink-0 items-center justify-center gap-3 rounded-full px-7 text-[15px] font-bold transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-60"
        >
          {status === "sending" ? "Sending securely…" : "Submit report"}
          <ArrowRight
            size={18}
            className="transition-transform group-hover:translate-x-1"
          />
        </button>
      </div>
    </form>
  );
}
