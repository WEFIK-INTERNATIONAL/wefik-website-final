"use client";

import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import ApplicationForm from "./ApplicationForm";

export default function ApplySection({ jobTitle, applyUrl }) {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <>
      <section className="cr-empty jb-apply">
        <span className="ct-glow" aria-hidden="true" />
        <h2>Interested in this position?</h2>
        <p>Send your resume and portfolio to join our team.</p>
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
          {applyUrl && (
            <a
              href={applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="more"
              style={{ color: "#fff" }}
            >
              Apply via external link
            </a>
          )}
        </div>
      </section>

      <ApplicationForm
        jobTitle={jobTitle}
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
      />
    </>
  );
}
