import { SEO, canonical } from "@/lib/seo";
import React from "react";
import LegalBase from "@/components/legal/LegalBase";

export const metadata = {
  title: "Refund & Cancellation Policy",
  description:
    "WEFIK's refund and cancellation terms for web design, development, branding and digital marketing projects.",
  alternates: { canonical: canonical("/legal/refund-cancellation-policy") },
  openGraph: {
    type: "website",
    url: canonical("/legal/refund-cancellation-policy"),
    title: `Refund & Cancellation Policy | ${SEO.siteName}`,
    description:
      "WEFIK's refund and cancellation terms for web design, development, branding and digital marketing projects.",
    images: [
      { url: SEO.ogImage.url, width: 1200, height: 630, alt: SEO.ogImage.alt },
    ],
  },
  robots: { index: true, follow: true },
};

export default function RefundPolicyPage() {
  return (
    <LegalBase title="Refund & Cancellation" lastUpdated="1 September 2025">
      <div className="space-y-12">
        <section>
          <p>
            Thank you for choosing our Web Development / SAAS / Software
            Development services. We strive to provide the best user experience
            and customer satisfaction.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-text-primary text-[26px] leading-tight font-semibold tracking-[-0.02em] md:text-[30px]">
            1. Cancellation Policy
          </h2>
          <div className="space-y-4">
            <h3 className="text-text-primary text-lg font-semibold tracking-tight">
              1.1 Subscription-Based Services
            </h3>
            <p>
              For subscription-based products or services, you can cancel your
              subscription at any time. Upon cancellation, you will continue to
              have access until the end of the current billing cycle.
            </p>
            <h3 className="text-text-primary text-lg font-semibold tracking-tight">
              1.2 Perpetual License Products
            </h3>
            <p>
              Perpetual license products are one-time purchases without an
              expiration date. Cancellation does not apply as they are not tied
              to a subscription model.
            </p>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-text-primary text-[26px] leading-tight font-semibold tracking-[-0.02em] md:text-[30px]">
            2. Refund Policy
          </h2>
          <div className="space-y-4">
            <h3 className="text-text-primary text-lg font-semibold tracking-tight">
              2.1 Eligibility for Refund
            </h3>
            <p>You may be eligible for a refund in the following cases:</p>
            <ul className="border-border/40 space-y-4 border-l-2 pl-6">
              <li>
                <span className="text-text-primary font-bold">
                  Technical Issues:
                </span>{" "}
                Significant technical issues or compatibility problems that
                prevent proper functioning.
              </li>
              <li>
                <span className="text-text-primary font-bold">
                  Dissatisfaction:
                </span>{" "}
                Dissatisfaction with features or performance, provided
                constructive feedback is given.
              </li>
              <li>
                <span className="text-text-primary font-bold">
                  Unauthorized Charges:
                </span>{" "}
                Unauthorized charges resulting from a purchase on our website.
              </li>
            </ul>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-text-primary text-[26px] leading-tight font-semibold tracking-[-0.02em] md:text-[30px]">
            3. Refund Process
          </h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              "Contact Support: Submit a refund request with order details.",
              "Evaluation: Our team will evaluate the request.",
              "Decision: If approved, refund is initiated within 7 days.",
              "Deactivation: For SAAS, software must be deactivated.",
            ].map((item, i) => (
              <li
                key={i}
                className="bg-bg-secondary rounded-xl p-4 text-sm font-medium"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-bg-secondary rounded-3xl p-8">
          <h2 className="text-text-primary mb-4 text-xl font-semibold tracking-tight md:text-2xl">
            Need Help?
          </h2>
          <p className="text-sm">
            For any questions or concerns regarding this policy, please contact
            our support team at{" "}
            <a
              href="mailto:info@wefik.in"
              className="text-accent hover:text-accent-bright font-medium underline underline-offset-2 transition-colors"
            >
              info@wefik.in
            </a>
            .
          </p>
        </section>
      </div>
    </LegalBase>
  );
}
