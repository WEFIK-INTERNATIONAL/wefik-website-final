"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { SERVICES } from "@/lib/services";
import { trackEvent } from "@/lib/analytics/track";
import SelectField from "@/components/ui/SelectField";
import { FIELD, LABEL, SUBMIT } from "@/components/ui/form";
import { useT } from "@/i18n/client";

const Req = () => (
  <span className="text-accent ml-0.5" aria-hidden="true">
    *
  </span>
);

// Project enquiry form. Posts to /api/support, which emails the team.
// serviceLabels: optional { [English service name]: shown name } from a
// translated page; the value sent stays the English name.
export default function LeadForm({
  defaultService = "",
  source = "website",
  requireWebsite = false,
  submitLabel,
  messagePlaceholder,
  serviceLabels,
}) {
  const { t } = useT();
  const submitText =
    submitLabel ?? t("client.contact.form.submit", "Send enquiry");
  const placeholderText =
    messagePlaceholder ??
    t(
      "client.contact.form.messagePlaceholder",
      "What are you building, and by when?"
    );
  const serviceLabel = (name) => serviceLabels?.[name] ?? name;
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
      if (!res.ok)
        throw new Error(
          data.error ||
            t("client.contact.form.errorGeneric", "Something went wrong.")
        );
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
          {t("client.contact.form.sentTitle", "Thanks, we've got it.")}
        </p>
        <p className="text-text-muted">
          {t(
            "client.contact.form.sentText",
            "We reply to every enquiry within 24 hours."
          )}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="bg-bg-card grid grid-cols-1 gap-x-5 gap-y-6 rounded-[28px] border border-[var(--line)] p-6 md:grid-cols-2 md:p-8"
    >
      <div>
        <label htmlFor="lead-name" className={LABEL}>
          {t("client.contact.form.name", "Name")}
          <Req />
        </label>
        <input
          id="lead-name"
          name="name"
          required
          minLength={2}
          maxLength={100}
          autoComplete="name"
          className={FIELD}
          placeholder={t("client.contact.form.namePlaceholder", "Your name")}
        />
      </div>
      <div>
        <label htmlFor="lead-email" className={LABEL}>
          {t("client.contact.form.email", "Email")}
          <Req />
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
          {t("client.contact.form.phone", "Phone / WhatsApp")}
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
          {requireWebsite
            ? t("client.contact.form.websiteRequired", "Your website")
            : t("client.contact.form.website", "Current website")}
          {requireWebsite && <Req />}
        </label>
        <input
          id="lead-website"
          name="website"
          inputMode="url"
          autoComplete="url"
          required={requireWebsite}
          maxLength={200}
          pattern="^\S+\.\S+$"
          title={t(
            "client.contact.form.websiteTitle",
            "Enter your website address, e.g. yourcompany.com"
          )}
          className={FIELD}
          placeholder="yourcompany.com"
        />
      </div>
      <div className={requireWebsite ? "hidden" : "md:col-span-2"}>
        <label htmlFor="lead-service" className={LABEL}>
          {t("client.contact.form.service", "What do you need?")}
        </label>
        <SelectField
          id="lead-service"
          name="service"
          defaultValue={defaultService}
          options={[
            {
              value: "",
              label: t("client.contact.form.serviceUnsure", "Not sure yet"),
            },
            {
              value: "Free Website Audit",
              label: t(
                "client.contact.form.serviceAudit",
                "Free Website Audit"
              ),
            },
            {
              value: "SEO Services",
              label: t("client.contact.form.serviceSeo", "SEO Services"),
            },
            ...SERVICES.map((s) => ({
              value: s.name,
              label: serviceLabel(s.name),
            })),
          ]}
        />
      </div>
      <div className="md:col-span-2">
        <label htmlFor="lead-message" className={LABEL}>
          {requireWebsite
            ? t("client.contact.form.focus", "What should we focus on?")
            : t("client.contact.form.message", "About your project")}
          <Req />
        </label>
        <textarea
          id="lead-message"
          name="message"
          required
          minLength={5}
          maxLength={1800}
          rows={4}
          className={`${FIELD} resize-y`}
          placeholder={placeholderText}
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
              {error}{" "}
              {t("client.contact.form.errorEmail", "You can also email")}{" "}
              <a href="mailto:info@wefik.in" className="underline">
                info@wefik.in
              </a>
              .
            </span>
          ) : (
            t("client.contact.form.reply", "We reply within 24 hours.")
          )}
        </p>
        <button
          type="submit"
          disabled={status === "sending"}
          className={SUBMIT}
        >
          {status === "sending"
            ? t("client.contact.form.sending", "Sending…")
            : submitText}
          <ArrowRight
            size={18}
            className="transition-transform group-hover:translate-x-1"
          />
        </button>
      </div>
    </form>
  );
}
