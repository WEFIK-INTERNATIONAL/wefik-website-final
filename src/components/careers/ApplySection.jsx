"use client";

import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import ApplicationForm from "./ApplicationForm";
import { useT } from "@/i18n/client";

const HR_EMAIL = "info@wefik.in";
const LINKEDIN_PAGE = "https://www.linkedin.com/company/wefik/";

// Three ways to apply: the form here (resume upload), email to HR, or the
// same role on LinkedIn (its job post, or a message to the company page).
export default function ApplySection({
  jobTitle,
  jobSlug,
  applyUrl,
  linkedinUrl,
}) {
  const { t } = useT();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const mail = `mailto:${HR_EMAIL}?subject=${encodeURIComponent(`Application: ${jobTitle}`)}`;

  return (
    <>
      <section className="cr-empty jb-apply">
        <span className="ct-glow" aria-hidden="true" />
        <h2>
          {t("client.careers.apply.title", "Interested in this position?")}
        </h2>
        <p>
          {t(
            "client.careers.apply.textStart",
            "Apply here with your resume, email it to"
          )}{" "}
          <a href={mail} style={{ color: "#fff", textDecoration: "underline" }}>
            {HR_EMAIL}
          </a>
          {t("client.careers.apply.textEnd", ", or apply through LinkedIn.")}
        </p>
        <div className="nf-actions">
          <button
            type="button"
            className="ct-btn"
            onClick={() => setIsFormOpen(true)}
          >
            {t("client.careers.apply.button", "Apply for this role")}
            <i aria-hidden="true">
              <ArrowRight size={16} />
            </i>
          </button>
          <a href={mail} className="more">
            {t("client.careers.apply.email", "Email your resume")}
          </a>
          <a
            href={linkedinUrl || LINKEDIN_PAGE}
            target="_blank"
            rel="noopener noreferrer"
            className="more"
          >
            {linkedinUrl
              ? t("client.careers.apply.linkedin", "Apply on LinkedIn")
              : t(
                  "client.careers.apply.linkedinMessage",
                  "Message us on LinkedIn"
                )}
          </a>
          {applyUrl && (
            <a
              href={applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="more"
            >
              {t("client.careers.apply.jobBoard", "Apply via job board")}
            </a>
          )}
        </div>
      </section>

      <ApplicationForm
        jobTitle={jobTitle}
        jobSlug={jobSlug}
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
      />
    </>
  );
}
