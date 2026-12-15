"use client";

import { useEffect } from "react";
import { ArrowRight } from "lucide-react";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error("[Error]", error);
  }, [error]);

  return (
    <main id="main" className="wrap nf">
      <div className="nf-card">
        <span className="ct-glow" aria-hidden="true" />
        <p className="nf-num" aria-hidden="true">
          Oops
        </p>
        <h1>Something went wrong.</h1>
        <p>
          We hit an unexpected error. Please try again. If it keeps happening,
          contact us at info@wefik.in.
        </p>
        <div className="nf-actions">
          <button type="button" className="ct-btn" onClick={() => reset()}>
            Try again
            <i aria-hidden="true">
              <ArrowRight size={16} />
            </i>
          </button>
        </div>
      </div>
    </main>
  );
}
