"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { SERVICES } from "@/lib/services";
import { trackEvent } from "@/lib/analytics/track";
import SelectField from "@/components/ui/SelectField";

const FIELD =
  "border-border bg-bg-primary text-text-primary placeholder:text-text-subtle focus:border-accent w-full rounded-2xl border px-4 py-3.5 text-base transition-colors outline-none md:text-[15px]";

const LABEL =
  "font-accent text-text-muted mb-2 block text-[9px] font-bold tracking-[0.38em] uppercase";

// Project enquiry form. Posts to /api/support, which emails the team.
export default function LeadForm({
  defaultService = "",
  source = "website",
  requireWebsite = false,
  submitLabel = "Send enquiry",
  messagePlaceholder = "What are you building, and by when?",
}) {
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const phone = String(form.get("phone") || "").trim();
    const service = String(form.get("service") || "").trim();
    const details = String(form.get("message") || "").trim();
    const website = String(form.get("website") || "").trim();

    const message = [
      `Service: ${service || "Not sure yet"}`,
      website ? `Website: ${website}` : null,
      phone ? `Phone: ${phone}` : null,
      `Source: ${source}`,
      "",
      details,
    ]
      .filter((line) => line !== false && line !== null)
      .join("\n");

    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          message,
          phone,
          service: service || "Not sure yet",
          website,
          source,
          details,
          hp_website: form.get("hp_website") || "",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      trackEvent("generate_lead", {
        form_source: source,
        service: service || "Not sure yet",
      });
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
          Thanks, we&apos;ve got it.
        </p>
        <p className="text-text-muted">
          We reply to every enquiry within 24 hours.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="border-border bg-bg-card grid grid-cols-1 gap-5 rounded-3xl border p-6 md:grid-cols-2 md:p-8"
    >
      <div>
        <label htmlFor="lead-name" className={LABEL}>
          Name *
        </label>
        <input
          id="lead-name"
          name="name"
          required
          minLength={2}
          maxLength={100}
          autoComplete="name"
          className={FIELD}
          placeholder="Your name"
        />
      </div>
      <div>
        <label htmlFor="lead-email" className={LABEL}>
          Email *
        </label>
        <input
          id="lead-email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          className={FIELD}
          placeholder="you@company.com"
        />
      </div>
      <div>
        <label htmlFor="lead-phone" className={LABEL}>
          Phone / WhatsApp
        </label>
        <input
          id="lead-phone"
          name="phone"
          type="tel"
          maxLength={20}
          autoComplete="tel"
          className={FIELD}
          placeholder="+91"
        />
      </div>
      <div>
        <label htmlFor="lead-website" className={LABEL}>
          {requireWebsite ? "Your website *" : "Current website"}
        </label>
        <input
          id="lead-website"
          name="website"
          inputMode="url"
          autoComplete="url"
          required={requireWebsite}
          maxLength={200}
          pattern="^\S+\.\S+$"
          title="Enter your website address, e.g. yourcompany.com"
          className={FIELD}
          placeholder="yourcompany.com"
        />
      </div>
      <div className={requireWebsite ? "hidden" : "md:col-span-2"}>
        <label htmlFor="lead-service" className={LABEL}>
          What do you need?
        </label>
        <SelectField
          id="lead-service"
          name="service"
          defaultValue={defaultService}
          options={[
            { value: "", label: "Not sure yet" },
            { value: "Free Website Audit", label: "Free Website Audit" },
            { value: "SEO Services", label: "SEO Services" },
            ...SERVICES.map((s) => ({ value: s.name, label: s.name })),
          ]}
        />
      </div>
      <div className="md:col-span-2">
        <label htmlFor="lead-message" className={LABEL}>
          {requireWebsite
            ? "What should we focus on? *"
            : "About your project *"}
        </label>
        <textarea
          id="lead-message"
          name="message"
          required
          minLength={5}
          maxLength={1800}
          rows={4}
          className={FIELD}
          placeholder={messagePlaceholder}
        />
      </div>
      {/* Honeypot: hidden from people, filled by bots. */}
      <input
        type="text"
        name="hp_website"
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
              <a href="mailto:info@wefik.in" className="underline">
                info@wefik.in
              </a>
              .
            </span>
          ) : (
            "We reply within 24 hours."
          )}
        </p>
        <button
          type="submit"
          disabled={status === "sending"}
          className="group bg-accent text-bg-primary inline-flex h-13 items-center justify-center gap-3 rounded-full px-7 text-[15px] font-bold transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : submitLabel}
          <ArrowRight
            size={18}
            className="transition-transform group-hover:translate-x-1"
          />
        </button>
      </div>
    </form>
  );
}
