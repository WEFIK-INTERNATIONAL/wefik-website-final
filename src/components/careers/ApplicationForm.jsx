"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, CheckCircle, AlertCircle, X } from "lucide-react";
import { applicationSchema as formSchema } from "@/lib/validation/careers";
import { useT } from "@/i18n/client";
import { m } from "@/i18n/t";

function Field({ id, label, error: msg, children }) {
  return (
    <div className="ap-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {msg && <span className="ap-err">{msg}</span>}
    </div>
  );
}

// The code from a colleague's personal link. It is remembered for this visit
// only, so looking at another job first does not lose it.
const readRef = () => {
  try {
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (ref) sessionStorage.setItem("wefik-ref", ref);
    return ref || sessionStorage.getItem("wefik-ref") || "";
  } catch {
    return "";
  }
};

// The shared validation rules speak English; show their messages in the
// page's language.
const VALIDATION = Object.fromEntries(
  [
    m("client.careers.v.urlLong", "URL is too long"),
    m("client.careers.v.urlInvalid", "Invalid URL"),
    m("client.careers.v.urlHttp", "Use an http(s) link"),
    m("client.careers.v.nameShort", "Name is too short"),
    m("client.careers.v.nameLong", "Name is too long"),
    m("client.careers.v.email", "Invalid email address"),
    m("client.careers.v.phoneLong", "Phone number is too long"),
    m("client.careers.v.messageShort", "Message is too short"),
    m("client.careers.v.messageLong", "Message is too long"),
  ].map((x) => [x.en, x])
);

const MAX_MB = 4;
const ACCEPT =
  ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export default function ApplicationForm({
  jobTitle,
  jobSlug,
  isOpen,
  onClose,
}) {
  const { t } = useT();
  const say = (msg) =>
    msg && VALIDATION[msg] ? t(VALIDATION[msg].key, msg) : msg;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(formSchema),
  });

  const pickFile = (e) => {
    const f = e.target.files?.[0] ?? null;
    setFileError("");
    if (f && f.size > MAX_MB * 1024 * 1024) {
      setFileError(
        t(
          "client.careers.form.fileTooLarge",
          "The file is larger than {mb} MB.",
          {
            mb: MAX_MB,
          }
        )
      );
      e.target.value = "";
      setFile(null);
      return;
    }
    setFile(f);
  };

  const onSubmit = async (data) => {
    if (!file && !data.resumeUrl) {
      setFileError(
        t(
          "client.careers.form.resumeMissing",
          "Attach your resume or paste a link to it."
        )
      );
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      const body = new FormData();
      for (const [k, v] of Object.entries(data)) body.append(k, v ?? "");
      body.append("jobSlug", jobSlug);
      const ref = readRef();
      if (ref) body.append("ref", ref);
      body.append("company", data.company ?? "");
      if (file) body.append("resume", file);
      const res = await fetch("/api/careers/apply", { method: "POST", body });
      const result = await res.json().catch(() => ({}));
      if (res.ok && result.success) {
        setIsSuccess(true);
        setFile(null);
        reset();
      } else {
        throw new Error(
          result.error ||
            t(
              "client.careers.form.sendFailed",
              "Your application could not be sent. Please email your resume to info@wefik.in."
            )
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    readRef();
  }, []);

  // Escape closes the dialog and the page behind it does not scroll.
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="ap-overlay" data-lenis-prevent>
      <div className="ap-scrim" onClick={onClose} aria-hidden="true" />
      <div
        className="ap-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ap-title"
      >
        <div className="ap-top">
          <div>
            <p className="eyebrow">
              {t("client.careers.form.eyebrow", "Job application")}
            </p>
            <h2 id="ap-title">
              {t("client.careers.form.title", "Apply for {job}", {
                job: jobTitle,
              })}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("client.careers.form.close", "Close")}
            className="ap-close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="ap-scroll">
          {isSuccess ? (
            <div className="ap-done">
              <span className="ct-ico" aria-hidden="true">
                <CheckCircle size={28} />
              </span>
              <h2>{t("client.careers.form.sentTitle", "Application sent!")}</h2>
              <p>
                {t(
                  "client.careers.form.sentText",
                  "Thank you for applying. Our team will review your application and get back to you soon."
                )}
              </p>
              <button
                type="button"
                className="ct-btn is-dark"
                onClick={onClose}
              >
                {t("client.careers.form.closeWindow", "Close window")}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="ap-form">
              <div className="ap-row">
                <Field
                  id="ap-name"
                  label={t("client.careers.form.name", "Full name *")}
                  error={say(errors.fullName?.message)}
                >
                  <input
                    id="ap-name"
                    {...register("fullName")}
                    placeholder={t(
                      "client.careers.form.namePlaceholder",
                      "John Doe"
                    )}
                  />
                </Field>
                <Field
                  id="ap-email"
                  label={t("client.careers.form.email", "Email address *")}
                  error={say(errors.email?.message)}
                >
                  <input
                    id="ap-email"
                    {...register("email")}
                    type="email"
                    placeholder="john@example.com"
                  />
                </Field>
              </div>
              <div className="ap-row">
                <Field
                  id="ap-phone"
                  label={t("client.careers.form.phone", "Phone number")}
                >
                  <input
                    id="ap-phone"
                    {...register("phone")}
                    placeholder="+91 98765 43210"
                  />
                </Field>
                <Field
                  id="ap-port"
                  label={t(
                    "client.careers.form.portfolio",
                    "Portfolio / LinkedIn"
                  )}
                  error={say(errors.portfolioUrl?.message)}
                >
                  <input
                    id="ap-port"
                    {...register("portfolioUrl")}
                    placeholder="https://behance.net/johndoe"
                  />
                </Field>
              </div>
              <Field
                id="ap-file"
                label={t(
                  "client.careers.form.resume",
                  "Resume (PDF or Word, up to {mb} MB) *",
                  { mb: MAX_MB }
                )}
                error={fileError}
              >
                <input
                  id="ap-file"
                  type="file"
                  accept={ACCEPT}
                  onChange={pickFile}
                />
              </Field>
              <Field
                id="ap-resume"
                label={t(
                  "client.careers.form.resumeLink",
                  "Or a link to your resume (Google Drive / Dropbox)"
                )}
                error={say(errors.resumeUrl?.message)}
              >
                <input
                  id="ap-resume"
                  {...register("resumeUrl")}
                  placeholder="https://drive.google.com/..."
                />
              </Field>
              {/* Spam trap: hidden from people, filled in by bots. */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: "-10000px",
                  width: 1,
                  height: 1,
                  overflow: "hidden",
                }}
              >
                <label htmlFor="ap-company">Company</label>
                <input
                  id="ap-company"
                  tabIndex={-1}
                  autoComplete="off"
                  {...register("company")}
                />
              </div>
              <Field
                id="ap-msg"
                label={t(
                  "client.careers.form.message",
                  "Cover letter / message *"
                )}
                error={say(errors.message?.message)}
              >
                <textarea
                  id="ap-msg"
                  {...register("message")}
                  rows={4}
                  placeholder={t(
                    "client.careers.form.messagePlaceholder",
                    "Tell us why you are a great fit..."
                  )}
                />
              </Field>

              {error && (
                <div className="ap-fail" role="alert">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="ap-submit"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    {t("client.careers.form.submitting", "Submitting...")}
                  </>
                ) : (
                  t("client.careers.form.submit", "Submit application")
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
