"use client";

import { useState } from "react";
import { CATEGORIES } from "@/lib/documents/model";
import {
  input,
  label,
  muted,
  primaryButton,
  secondaryButton,
  errorBox,
  okBox,
  sendJson,
} from "../../ui";
import Dialog from "./Dialog";

function Field({ id, title, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className={label}>
        {title}
      </label>
      {children}
      {hint && <p className={`mt-1 ${muted}`}>{hint}</p>}
    </div>
  );
}

const today = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const HINTS = {
  people: ["Person's full name", "Role, course or internship"],
  sales: ["Client's name", "Project or service"],
  other: ["Person's or company's name", "What it covers"],
};

export function NewDocument({ types, onClose, onDone }) {
  const [form, setForm] = useState({
    type: types[0]?.code ?? "",
    holder: "",
    title: "",
    issuedOn: today(),
    note: "",
  });
  // One key for this form: sending it twice still makes one document.
  const [requestKey] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const type = types.find((t) => t.code === form.type);
  const [who, what] = HINTS[type?.category] ?? HINTS.other;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { ok, data } = await sendJson("/api/portal/documents", "POST", {
      ...form,
      requestKey,
    });
    setBusy(false);
    if (!ok) return setError(data.error || "Couldn't create the number.");
    onDone(data.document);
  };

  return (
    <Dialog title="New document" onClose={onClose}>
      <form className="space-y-4" onSubmit={submit}>
        <Field id="d-type" title="Type">
          <select
            id="d-type"
            className={input}
            value={form.type}
            onChange={set("type")}
          >
            {types.map((t) => (
              <option key={t.code} value={t.code}>
                {t.name} ({t.code})
              </option>
            ))}
          </select>
        </Field>
        <Field
          id="d-holder"
          title={who}
          hint="Exactly as printed. It can't be edited later."
        >
          <input
            id="d-holder"
            className={input}
            required
            minLength={2}
            maxLength={160}
            autoComplete="off"
            value={form.holder}
            onChange={set("holder")}
          />
        </Field>
        <Field
          id="d-title"
          title={what}
          hint="Shown to anyone who verifies the document. Leave out amounts."
        >
          <input
            id="d-title"
            className={input}
            required
            minLength={2}
            maxLength={200}
            autoComplete="off"
            value={form.title}
            onChange={set("title")}
          />
        </Field>
        <Field id="d-date" title="Date on the document">
          <input
            id="d-date"
            type="date"
            className={input}
            required
            value={form.issuedOn}
            onChange={set("issuedOn")}
          />
        </Field>
        <Field
          id="d-note"
          title="Note for staff (optional)"
          hint="Never shown to the public."
        >
          <input
            id="d-note"
            className={input}
            maxLength={500}
            autoComplete="off"
            value={form.note}
            onChange={set("note")}
          />
        </Field>
        {error && (
          <p role="alert" className={errorBox}>
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button type="button" className={secondaryButton} onClick={onClose}>
            Close
          </button>
          <button type="submit" className={primaryButton} disabled={busy}>
            {busy ? "Creating…" : "Create number"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

export function NewType({ categories, onClose, onDone }) {
  const [form, setForm] = useState({
    code: "",
    name: "",
    category: categories[0],
    financialYear: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { ok, data } = await sendJson(
      "/api/portal/documents/types",
      "POST",
      form
    );
    setBusy(false);
    if (!ok) return setError(data.error || "Couldn't add the type.");
    onDone(data.type);
  };
  return (
    <Dialog title="Add a document type" onClose={onClose}>
      <form className="space-y-4" onSubmit={submit}>
        <Field id="t-name" title="Name">
          <input
            id="t-name"
            className={input}
            required
            minLength={3}
            maxLength={60}
            placeholder="Letter of recommendation"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </Field>
        <Field
          id="t-code"
          title="Three-letter code"
          hint={`Numbers will look like WFK-${form.code || "LOR"}-26-00001. It can't be changed later.`}
        >
          <input
            id="t-code"
            className={`${input} font-mono uppercase`}
            required
            pattern="[A-Za-z]{3}"
            maxLength={3}
            value={form.code}
            onChange={(e) =>
              setForm({ ...form, code: e.target.value.toUpperCase() })
            }
          />
        </Field>
        <Field id="t-category" title="Kind" hint="HR can use People documents.">
          <select
            id="t-category"
            className={input}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {CATEGORIES[c]}
              </option>
            ))}
          </select>
        </Field>
        <label className="flex items-center gap-2 text-xs font-semibold">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[var(--color-accent,#3f5c10)]"
            checked={form.financialYear}
            onChange={(e) =>
              setForm({ ...form, financialYear: e.target.checked })
            }
          />
          Count by financial year (April to March)
        </label>
        {error && (
          <p role="alert" className={errorBox}>
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button type="button" className={secondaryButton} onClick={onClose}>
            Close
          </button>
          <button type="submit" className={primaryButton} disabled={busy}>
            {busy ? "Adding…" : "Add type"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

export function ImportOld({ types, onClose, onDone }) {
  const [text, setText] = useState("");
  const [check, setCheck] = useState(null);
  const [saved, setSaved] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const send = async (save) => {
    setBusy(true);
    setError("");
    const { ok, data } = await sendJson(
      "/api/portal/documents/import",
      "POST",
      { text, save }
    );
    setBusy(false);
    if (!ok) return setError(data.error || "Couldn't check the rows.");
    setCheck(data);
    if (save) {
      setSaved(data);
      onDone();
    }
  };
  return (
    <Dialog title="Import old numbers" onClose={onClose} wide>
      {saved ? (
        <>
          <p role="status" className={okBox}>
            {saved.added} imported
            {saved.skipped
              ? `, ${saved.skipped} were already in the register`
              : ""}
            .
          </p>
          <div className="flex justify-end">
            <button type="button" className={primaryButton} onClick={onClose}>
              Done
            </button>
          </div>
        </>
      ) : (
        <>
          <p className={muted}>
            Paste rows from a sheet in this order: number, name, title, type
            code, date (YYYY-MM-DD). Type codes:{" "}
            {types.map((t) => `${t.code} ${t.name.toLowerCase()}`).join(", ")}.
          </p>
          <div>
            <label htmlFor="i-rows" className={label}>
              Rows
            </label>
            <textarea
              id="i-rows"
              rows={10}
              className={`${input} font-mono whitespace-pre`}
              placeholder={
                "WFK230101001,Full Name,Graphics Design,OFR,2023-11-10"
              }
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setCheck(null);
              }}
            />
          </div>
          {check && (
            <div role="status" className="space-y-2 text-xs">
              <p className="font-bold">{check.ready} ready to import</p>
              {check.review.length > 0 && (
                <p>
                  Given to more than one person, so saved as &quot;Needs
                  review&quot;:{" "}
                  <span className="font-mono">{check.review.join(", ")}</span>
                </p>
              )}
              {check.errors.length > 0 && (
                <ul className="max-h-40 list-disc space-y-1 overflow-y-auto pl-5 text-red-600 dark:text-red-400">
                  {check.errors.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {error && (
            <p role="alert" className={errorBox}>
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" className={secondaryButton} onClick={onClose}>
              Close
            </button>
            {check?.ready > 0 && !check.errors.length ? (
              <button
                type="button"
                className={primaryButton}
                disabled={busy}
                onClick={() => send(true)}
              >
                {busy ? "Importing…" : `Import ${check.ready}`}
              </button>
            ) : (
              <button
                type="button"
                className={primaryButton}
                disabled={busy || !text.trim()}
                onClick={() => send(false)}
              >
                {busy ? "Checking…" : "Check rows"}
              </button>
            )}
          </div>
        </>
      )}
    </Dialog>
  );
}
