"use client";

import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import ApplicationForm from "./ApplicationForm";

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
  const [isFormOpen, setIsFormOpen] = useState(false);
  const mail = `mailto:${HR_EMAIL}?subject=${encodeURIComponent(`Application: ${jobTitle}`)}`;

  return (
    <>
      <section className="cr-empty jb-apply">
        <span className="ct-glow" aria-hidden="true" />
        <h2>Interested in this position?</h2>
        <p>
          Apply here with your resume, email it to{" "}
          <a href={mail} style={{ color: "#fff", textDecoration: "underline" }}>
            {HR_EMAIL}
          </a>
          , or apply through LinkedIn.
        </p>
        <div className="nf-actions">
          <button
            type="button"
            className="ct-btn"
            onClick={() => setIsFormOpen(true)}
          >
            Apply for this role
            <i aria-hidden="true">
              <ArrowRight size={16} />
            </i>
          </button>
          <a href={mail} className="more">
            Email your resume
          </a>
          <a
            href={linkedinUrl || LINKEDIN_PAGE}
            target="_blank"
            rel="noopener noreferrer"
            className="more"
          >
            {linkedinUrl ? "Apply on LinkedIn" : "Message us on LinkedIn"}
          </a>
          {applyUrl && (
            <a
              href={applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="more"
            >
              Apply via job board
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
