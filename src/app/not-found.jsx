import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata = {
  title: "404 — Page Not Found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main id="main" className="wrap nf">
      <div className="nf-card">
        <span className="ct-glow" aria-hidden="true" />
        <p className="nf-num" aria-hidden="true">
          404
        </p>
        <h1>Page not found.</h1>
        <p>
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back on track.
        </p>
        <div className="nf-actions">
          <Link href="/" className="ct-btn">
            Back to home
            <i aria-hidden="true">
              <ArrowRight size={16} />
            </i>
          </Link>
          <Link href="/contact" className="more">
            Contact us
          </Link>
        </div>
      </div>
    </main>
  );
}
