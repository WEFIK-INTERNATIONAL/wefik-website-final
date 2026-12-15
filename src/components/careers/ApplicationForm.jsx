"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, CheckCircle, AlertCircle, X } from "lucide-react";
import { submitApplication } from "@/app/actions/careers";
import { applicationSchema as formSchema } from "@/lib/validation/careers";

function Field({ id, label, error: msg, children }) {
  return (
    <div className="ap-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {msg && <span className="ap-err">{msg}</span>}
    </div>
  );
}

export default function ApplicationForm({ jobTitle, isOpen, onClose }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const result = await submitApplication({ ...data, jobTitle });
      if (result.success) {
        setIsSuccess(true);
        reset();
      } else {
        throw new Error(result.error || "Failed to submit application");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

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
            <p className="eyebrow">Job application</p>
            <h2 id="ap-title">Apply for {jobTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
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
              <h2>Application sent!</h2>
              <p>
                Thank you for applying. Our team will review your application
                and get back to you soon.
              </p>
              <button
                type="button"
                className="ct-btn is-dark"
                onClick={onClose}
              >
                Close window
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="ap-form">
              <div className="ap-row">
                <Field
                  id="ap-name"
                  label="Full name *"
                  error={errors.fullName?.message}
                >
                  <input
                    id="ap-name"
                    {...register("fullName")}
                    placeholder="John Doe"
                  />
                </Field>
                <Field
                  id="ap-email"
                  label="Email address *"
                  error={errors.email?.message}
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
                <Field id="ap-phone" label="Phone number">
                  <input
                    id="ap-phone"
                    {...register("phone")}
                    placeholder="+91 98765 43210"
                  />
                </Field>
                <Field
                  id="ap-port"
                  label="Portfolio / LinkedIn"
                  error={errors.portfolioUrl?.message}
                >
                  <input
                    id="ap-port"
                    {...register("portfolioUrl")}
                    placeholder="https://behance.net/johndoe"
                  />
                </Field>
              </div>
              <Field
                id="ap-resume"
                label="Resume link (Google Drive / Dropbox) *"
                error={errors.resumeUrl?.message}
              >
                <input
                  id="ap-resume"
                  {...register("resumeUrl")}
                  placeholder="https://drive.google.com/..."
                />
              </Field>
              <Field
                id="ap-msg"
                label="Cover letter / message *"
                error={errors.message?.message}
              >
                <textarea
                  id="ap-msg"
                  {...register("message")}
                  rows={4}
                  placeholder="Tell us why you are a great fit..."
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
                    Submitting...
                  </>
                ) : (
                  "Submit application"
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
