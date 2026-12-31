import { SEO, canonical, officeLine } from "@/lib/seo";
import React from "react";
import LegalBase from "@/components/legal/LegalBase";

export const metadata = {
  title: "Imprint",
  description:
    "Legal and contact details for WEFIK, a digital agency with offices on Dr. G.S. Bose Road and in Kestopur, Kolkata, India.",
  alternates: { canonical: canonical("/legal/imprint") },
  openGraph: {
    type: "website",
    url: canonical("/legal/imprint"),
    title: `Imprint | ${SEO.siteName}`,
    description:
      "Legal and contact details for WEFIK, a digital agency with offices on Dr. G.S. Bose Road and in Kestopur, Kolkata, India.",
    images: [
      { url: SEO.ogImage.url, width: 1200, height: 630, alt: SEO.ogImage.alt },
    ],
  },
  robots: { index: true, follow: true },
};

export default function ImprintPage() {
  return (
    <LegalBase title="Imprint" lastUpdated="1 September 2025">
      <div className="space-y-12">
        <section className="space-y-6">
          <h2 className="text-text-primary text-[26px] leading-tight font-semibold tracking-[-0.02em] md:text-[30px]">
            Contact Information
          </h2>
          <div className="bg-bg-secondary rounded-3xl p-8">
            <address className="space-y-2 text-lg not-italic">
              <p className="text-text-primary font-bold">
                WEFIK INTERNATIONAL LTD
              </p>
              {SEO.offices.map((o) => (
                <p key={o.label}>
                  <span className="text-text-primary font-bold">
                    {o.label}:
                  </span>{" "}
                  {officeLine(o)}, India
                </p>
              ))}
              <div className="space-y-2 overflow-hidden pt-4">
                <p>
                  <span className="text-text-primary font-bold">Phone:</span>{" "}
                  +91 9609653522
                </p>
                <p>
                  <span className="text-text-primary font-bold">Email:</span>{" "}
                  <a
                    href="mailto:info@wefik.in"
                    className="text-accent hover:text-accent-bright font-medium underline underline-offset-2 transition-colors"
                  >
                    info@wefik.in
                  </a>
                </p>
              </div>
            </address>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-text-primary text-[26px] leading-tight font-semibold tracking-[-0.02em] md:text-[30px]">
            Represented By
          </h2>
          <p>Wefik International Ltd.</p>
        </section>

        <section className="space-y-6">
          <h2 className="text-text-primary text-[26px] leading-tight font-semibold tracking-[-0.02em] md:text-[30px]">
            Press and Brand Assets
          </h2>
          <p>
            Official WEFIK logos, the wordmark, brand colours and ready-made
            banners are free to download from our{" "}
            <a
              href="/legal/brand-assets"
              className="text-accent hover:text-accent-bright font-medium underline underline-offset-2 transition-colors"
            >
              Brand &amp; Asset Library
            </a>
            , together with the rules for using them. For anything else, write
            to{" "}
            <a
              href="mailto:info@wefik.in"
              className="text-accent hover:text-accent-bright font-medium underline underline-offset-2 transition-colors"
            >
              info@wefik.in
            </a>
            .
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-text-primary text-[26px] leading-tight font-semibold tracking-[-0.02em] md:text-[30px]">
            Disclaimer
          </h2>
          <p>
            References and links to third-party websites are outside our area of
            responsibility. Any responsibility for such websites is rejected.
            Access and use of such websites is at the user&apos;s own risk.
          </p>
        </section>
      </div>
    </LegalBase>
  );
}
