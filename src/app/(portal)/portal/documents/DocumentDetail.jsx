"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  Copy,
  Check,
  DownloadSimple,
  ArrowSquareOut,
} from "@phosphor-icons/react";
import { STATUSES, formatCode, verifyUrl } from "@/lib/documents/model";
import {
  input,
  label,
  muted,
  primaryButton,
  secondaryButton,
  errorBox,
  sendJson,
} from "../../ui";
import Dialog from "./Dialog";

function CopyRow({ name, value, mono = true }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border,#e1e3e1)] py-2.5 dark:border-[#262626]">
      <div className="min-w-0">
        <p className={muted}>{name}</p>
        <p
          className={`text-sm font-semibold break-all ${mono ? "font-mono" : ""}`}
        >
          {value}
        </p>
      </div>
      <button
        type="button"
        onClick={copy}
        className={secondaryButton}
        aria-label={`Copy ${name.toLowerCase()}`}
      >
        {copied ? (
          <Check size={14} aria-hidden="true" />
        ) : (
          <Copy size={14} aria-hidden="true" />
        )}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

const long = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "long",
  timeZone: "UTC",
});
const stamp = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

export default function DocumentDetail({
  doc,
  typeName,
  isAdmin,
  domain,
  onClose,
  onChange,
}) {
  const link = verifyUrl(domain, doc.number, doc.code);
  const [qr, setQr] = useState("");
  const [mode, setMode] = useState(""); // "cancel" | "settle"
  const [form, setForm] = useState({
    holder: "",
    title: doc.title,
    reason: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    QRCode.toDataURL(link, {
      width: 1024,
      margin: 2,
      errorCorrectionLevel: "M",
    }).then(setQr, () => setQr(""));
  }, [link]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { ok, data } = await sendJson(
      `/api/portal/documents/${doc.id}`,
      "PATCH",
      { action: mode, ...form }
    );
    setBusy(false);
    if (!ok) return setError(data.error || "Couldn't save the change.");
    setMode("");
    onChange(data.document);
  };

  return (
    <Dialog title={typeName} onClose={onClose} wide>
      <div className="grid gap-6 sm:grid-cols-[200px_1fr]">
        <div className="space-y-2">
          <div className="rounded-xl border border-[var(--color-border,#e1e3e1)] bg-white p-2">
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element -- generated in the browser
              <img
                src={qr}
                alt={`QR code that verifies ${doc.number}`}
                width="184"
                height="184"
                className="h-auto w-full"
              />
            ) : (
              <div className="aspect-square" />
            )}
          </div>
          <a
            className={`${secondaryButton} w-full justify-center`}
            href={qr || undefined}
            download={`${doc.number.replace(/[^\w-]+/g, "-")}-qr.png`}
          >
            <DownloadSimple size={14} aria-hidden="true" /> Download QR
          </a>
          <a
            className={`${secondaryButton} w-full justify-center`}
            href={link}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ArrowSquareOut size={14} aria-hidden="true" /> See public page
          </a>
        </div>
        <div>
          <CopyRow name="Number" value={doc.number} />
          {doc.code && (
            <CopyRow name="Security code" value={formatCode(doc.code)} />
          )}
          <CopyRow name="Verify link" value={link} />
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-xs">
            {[
              ["Status", STATUSES[doc.status]],
              ["Name", doc.holder_name],
              ["For", doc.title],
              ["Date", long.format(new Date(doc.issued_on))],
              [
                "Created",
                `${stamp.format(new Date(doc.created_at))}${doc.creator?.full_name ? ` by ${doc.creator.full_name}` : ""}`,
              ],
              doc.note && ["Note", doc.note],
              doc.cancel_reason && ["Cancelled", doc.cancel_reason],
            ]
              .filter(Boolean)
              .map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className={muted}>{k}</dt>
                  <dd className="font-semibold break-words">{v}</dd>
                </div>
              ))}
          </dl>
        </div>
      </div>

      {error && (
        <p role="alert" className={errorBox}>
          {error}
        </p>
      )}

      {mode ? (
        <form
          onSubmit={submit}
          className="space-y-4 border-t border-[var(--color-border,#e1e3e1)] pt-5 dark:border-[#262626]"
        >
          {mode === "settle" && (
            <>
              <div>
                <label htmlFor="s-holder" className={label}>
                  Who really holds this number?
                </label>
                <input
                  id="s-holder"
                  className={input}
                  required
                  minLength={2}
                  maxLength={160}
                  value={form.holder}
                  onChange={(e) => setForm({ ...form, holder: e.target.value })}
                />
                <p className={`mt-1 ${muted}`}>
                  Give everyone else a new document with a new number.
                </p>
              </div>
              <div>
                <label htmlFor="s-title" className={label}>
                  For
                </label>
                <input
                  id="s-title"
                  className={input}
                  required
                  minLength={2}
                  maxLength={200}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
            </>
          )}
          <div>
            <label htmlFor="s-reason" className={label}>
              Reason (kept in the activity log)
            </label>
            <textarea
              id="s-reason"
              rows={2}
              className={input}
              required
              minLength={3}
              maxLength={1000}
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
            />
            {mode === "cancel" && (
              <p className={`mt-1 ${muted}`}>
                The public page will say this document is cancelled. This
                can&apos;t be undone, and the number is never used again.
              </p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className={secondaryButton}
              onClick={() => setMode("")}
            >
              Go back
            </button>
            <button
              type="submit"
              disabled={busy}
              className={
                mode === "cancel"
                  ? `${primaryButton} !bg-red-600 hover:!bg-red-700`
                  : primaryButton
              }
            >
              {busy
                ? "Saving…"
                : mode === "cancel"
                  ? "Cancel this document"
                  : "Save the holder"}
            </button>
          </div>
        </form>
      ) : (
        doc.status !== "cancelled" && (
          <div className="flex justify-end gap-2 border-t border-[var(--color-border,#e1e3e1)] pt-5 dark:border-[#262626]">
            {doc.status === "review" && isAdmin && (
              <button
                type="button"
                className={primaryButton}
                onClick={() => setMode("settle")}
              >
                Settle who holds it
              </button>
            )}
            <button
              type="button"
              className={secondaryButton}
              onClick={() => setMode("cancel")}
            >
              Cancel document
            </button>
          </div>
        )
      )}
    </Dialog>
  );
}
