"use client";

import { useRef, useState } from "react";
import { ArrowRight, Check, Paperclip, X, Lock } from "lucide-react";
import SelectField from "@/components/ui/SelectField";
import { FIELD, LABEL, HINT, SUBMIT } from "@/components/ui/form";
import {
  VULN_TYPES,
  SEVERITIES,
  DISCLOSURE_STATES,
  MAX_EVIDENCE_BYTES,
  SECURITY_EMAIL,
} from "@/lib/security/report";

function Field({ id, label, required, hint, wide, children }) {
  return (
    <div className={wide ? "md:col-span-2" : undefined}>
      <label htmlFor={id} className={LABEL}>
        {label}
        {required && (
          <span className="text-accent ml-0.5" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && <p className={HINT}>{hint}</p>}
    </div>
  );
}

// One numbered step of the form: a heading, a line of context, its fields.
function Step({ n, title, intro, children }) {
  return (
    <fieldset className="grid grid-cols-1 gap-x-5 gap-y-6 border-t border-[var(--line)] pt-8 first:border-t-0 first:pt-0 md:grid-cols-2">
      <legend className="sr-only">{title}</legend>
      <div className="flex items-start gap-4 md:col-span-2" aria-hidden="true">
        <span className="bg-bg-secondary text-text-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold tabular-nums dark:bg-white/10">
          {n}
        </span>
        <span>
          <span className="text-text-primary block text-lg font-semibold tracking-tight">
            {title}
          </span>
          {intro && (
            <span className="text-text-subtle mt-0.5 block text-sm leading-relaxed">
              {intro}
            </span>
          )}
        </span>
      </div>
      {children}
    </fieldset>
  );
}

function Tick({ name, children }) {
  return (
    <label className="hover:border-text-subtle has-[:checked]:border-accent/60 has-[:checked]:bg-accent/5 flex cursor-pointer items-start gap-3.5 rounded-2xl border border-[var(--line)] p-4 text-[15px] leading-relaxed transition-colors md:col-span-2 dark:border-white/12">
      <input
        type="checkbox"
        name={name}
        value="yes"
        required
        className="accent-accent mt-1 h-[18px] w-[18px] shrink-0 cursor-pointer"
      />
      <span className="text-text-muted">{children}</span>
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
        className="bg-bg-card flex flex-col items-start gap-4 rounded-[28px] border border-[var(--line)] p-8 md:p-10"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#a3e635] text-[#0f1a05]">
          <Check size={22} />
        </span>
        <p className="text-text-primary text-2xl font-semibold tracking-tight">
          Thank you. Your report is with our team.
        </p>
        <p className="text-text-muted max-w-[60ch] text-[15px] leading-relaxed">
          Your reference is{" "}
          <strong className="text-text-primary bg-bg-secondary rounded-md px-1.5 py-0.5 font-mono text-sm">
            {reference}
          </strong>
          . We&apos;ve emailed you a copy. Please quote it in any follow-up, and
          keep the details private until we confirm the fix.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="bg-bg-card grid gap-8 rounded-[28px] border border-[var(--line)] p-6 md:p-10"
    >
      <Step
        n="1"
        title="About you"
        intro="So we can reply, and credit you if you'd like."
      >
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
          label="Email"
          required
          hint="Used only to talk to you about this report."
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
      </Step>

      <Step
        n="2"
        title="What is affected"
        intro="The product and the exact place the issue lives."
      >
        <Field id="sr-asset" label="Product or service" required>
          <SelectField
            id="sr-asset"
            name="asset"
            defaultValue="website"
            options={assets}
          />
        </Field>
        <Field id="sr-url" label="Affected URL, endpoint or version" required>
          <input
            id="sr-url"
            name="assetUrl"
            required
            minLength={3}
            maxLength={500}
            className={FIELD}
            placeholder="https://www.wefik.in/…"
          />
        </Field>
        <Field id="sr-type" label="Vulnerability type" required>
          <SelectField
            id="sr-type"
            name="vulnType"
            defaultValue={VULN_TYPES[0]}
            options={VULN_TYPES.map((v) => ({ value: v, label: v }))}
          />
        </Field>
        <Field
          id="sr-sev"
          label="Your severity estimate"
          required
          hint="We confirm severity after our own assessment."
        >
          <SelectField
            id="sr-sev"
            name="severity"
            defaultValue="medium"
            options={SEVERITIES.map((s) => ({
              value: s.value,
              label: `${s.label} — ${s.hint}`,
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
      </Step>

      <Step
        n="3"
        title="The details"
        intro="Clear steps help us confirm and fix it faster."
      >
        <Field id="sr-title" label="Short title" required wide>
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
          label="Description"
          required
          hint="What the issue is and which component it affects."
          wide
        >
          <textarea
            id="sr-desc"
            name="description"
            required
            minLength={30}
            maxLength={6000}
            rows={5}
            className={`${FIELD} resize-y`}
            placeholder="Describe the vulnerability."
          />
        </Field>
        <Field
          id="sr-steps"
          label="Steps to reproduce"
          required
          hint="Numbered steps with the requests, payloads and test accounts you used."
          wide
        >
          <textarea
            id="sr-steps"
            name="steps"
            required
            minLength={20}
            maxLength={6000}
            rows={6}
            className={`${FIELD} resize-y font-mono text-sm`}
            placeholder={"1. Go to …\n2. Send …\n3. Observe …"}
          />
        </Field>
        <Field
          id="sr-impact"
          label="Impact"
          required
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
            className={`${FIELD} resize-y`}
            placeholder="e.g. Read any customer's invoices without signing in."
          />
        </Field>
        <Field id="sr-fix" label="Suggested fix" wide>
          <textarea
            id="sr-fix"
            name="fix"
            maxLength={3000}
            rows={3}
            className={`${FIELD} resize-y`}
            placeholder="Optional"
          />
        </Field>
      </Step>

      <Step
        n="4"
        title="Evidence"
        intro="Optional, but it speeds things up. Everything stays private."
      >
        <Field
          id="sr-poc"
          label="Proof-of-concept link"
          hint="An unlisted video or private gist. No public posts, please."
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
          hint="PDF, PNG, JPG or .txt, up to 4 MB."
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
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className={`${FIELD} flex min-w-0 items-center gap-2.5 text-left ${file ? "" : "text-text-subtle"}`}
            >
              <Paperclip size={16} aria-hidden="true" className="shrink-0" />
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
                className="text-text-subtle hover:text-text-primary hover:bg-bg-secondary rounded-full p-2.5 transition-colors"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </Field>
        <Field id="sr-disc" label="Has anyone else seen this?" required wide>
          <SelectField
            id="sr-disc"
            name="disclosure"
            defaultValue="private"
            options={DISCLOSURE_STATES}
          />
        </Field>
      </Step>

      <Step
        n="5"
        title="Confirmations"
        intro="Please confirm each one before you send."
      >
        <Tick name="agreePolicy">
          I have read and agree to this vulnerability disclosure policy,
          including its scope and rules of engagement.
        </Tick>
        <Tick name="agreeConduct">
          I tested only my own or test accounts, did not access, change or keep
          other people&apos;s data beyond what was needed to show the issue, and
          did not disrupt any service.
        </Tick>
        <Tick name="agreeConfidential">
          I will keep this report confidential until WEFIK confirms a fix or 90
          days have passed, whichever comes first, unless we agree otherwise.
        </Tick>
      </Step>

      {/* Spam trap: hidden from people, filled in by bots. */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="flex flex-col gap-4 border-t border-[var(--line)] pt-8 md:flex-row md:items-center md:justify-between">
        <p
          className="text-text-subtle flex items-start gap-2 text-sm leading-relaxed"
          aria-live="polite"
        >
          {status === "error" ? (
            <span className="text-red-600 dark:text-red-400">
              {error} You can also email{" "}
              <a
                href={`mailto:${SECURITY_EMAIL}`}
                className="underline underline-offset-2"
              >
                {SECURITY_EMAIL}
              </a>
              .
            </span>
          ) : (
            <>
              <Lock size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
              Sent over an encrypted connection. We reply within 3 business
              days.
            </>
          )}
        </p>
        <button
          type="submit"
          disabled={status === "sending"}
          className={SUBMIT}
        >
          {status === "sending" ? "Sending…" : "Submit report"}
          <ArrowRight
            size={18}
            className="transition-transform group-hover:translate-x-1"
          />
        </button>
      </div>
    </form>
  );
}
