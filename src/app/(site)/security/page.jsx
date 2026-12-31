import { ShieldCheck, Clock, EyeOff, Award } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import SecurityReportForm from "@/components/security/SecurityReportForm";
import { AFFECTED_ASSETS } from "@/lib/security/assets";
import {
  RESPONSE_TARGETS,
  SECURITY_EMAIL,
  SECURITY_PATH,
} from "@/lib/security/report";
import { PRODUCTS } from "@/lib/products";
import { SEO, canonical } from "@/lib/seo";

const TITLE = "Report a Security Issue";
const DESCRIPTION =
  "WEFIK's vulnerability disclosure policy: what is in scope, the rules for testing, our safe-harbour promise and response times, and a secure form to report a security issue.";
const UPDATED = "31 December 2026";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: canonical(SECURITY_PATH) },
  openGraph: {
    type: "website",
    url: canonical(SECURITY_PATH),
    title: `${TITLE} | ${SEO.siteName}`,
    description: DESCRIPTION,
    images: [
      { url: SEO.ogImage.url, width: 1200, height: 630, alt: SEO.ogImage.alt },
    ],
  },
  robots: { index: true, follow: true },
};

const H2 =
  "text-text-primary scroll-mt-28 text-[26px] leading-tight font-semibold tracking-[-0.02em] md:text-[30px]";
const H3 = "text-text-primary text-lg font-semibold tracking-tight";
const LIST = "space-y-2.5 pl-5 marker:text-text-subtle list-disc [&>li]:pl-1";

const SECTIONS = [
  ["commitment", "Our commitment"],
  ["scope", "Scope"],
  ["out-of-scope", "Out of scope"],
  ["rules", "Rules of engagement"],
  ["safe-harbour", "Safe harbour"],
  ["good-report", "Writing a good report"],
  ["process", "What happens next"],
  ["disclosure", "Disclosure and credit"],
  ["data", "How we handle your report"],
  ["report", "Submit a report"],
];

const HIGHLIGHTS = [
  [Clock, "3 business days", "to acknowledge every report"],
  [ShieldCheck, "Safe harbour", "for good-faith research"],
  [EyeOff, "Private by default", "reports and files stay confidential"],
  [Award, "Public credit", "if you want it, once fixed"],
];

const OUT_OF_SCOPE = [
  "Denial-of-service, load or stress testing, and volumetric attacks.",
  "Social engineering, phishing or pretexting of WEFIK staff, clients or partners.",
  "Physical attacks on offices, devices or data centres.",
  "Findings from automated scanners without a working proof of concept.",
  "Missing security headers, cookie flags or TLS settings with no demonstrated impact.",
  "Missing or weak SPF, DKIM or DMARC records.",
  "Clickjacking on pages with no sensitive actions.",
  "CSRF on logout or on forms that change nothing of value.",
  "Self-XSS, or issues that need a victim to paste code into their own browser.",
  "Rate limiting on non-authentication endpoints.",
  "User or email enumeration with no further impact.",
  "Software version disclosure or banner grabbing on its own.",
  "Issues that only affect outdated or unsupported browsers and operating systems.",
  "Vulnerabilities in third-party services we use (for example hosting, CDN, CMS or payment providers). Report those to the vendor directly.",
  "Leaked credentials found in public sources: tell us, but do not use them.",
];

const DO = [
  "Use only accounts you own or test accounts you create yourself.",
  "Stop as soon as you have confirmed the issue, and report it straight away.",
  "Access, change or download only the minimum data needed to prove the issue, and delete anything you obtained once you have reported it.",
  "Keep your testing to a pace that does not affect other users or our systems.",
  "Give us reasonable time to fix the issue before you share anything publicly.",
];

const DONT = [
  "Access, change, delete or keep data belonging to other users, clients or WEFIK.",
  "Run tests that could degrade or interrupt a service, or send spam.",
  "Upload malware, open backdoors, or keep access after you have found an issue.",
  "Move from one system to another (pivot) after gaining access.",
  "Demand payment or threaten to disclose an issue. That is extortion, not research, and this policy does not cover it.",
  "Break any applicable law, including the Information Technology Act, 2000 (India).",
];

export default function SecurityPage() {
  const productNames = PRODUCTS.map((p) => p.name).join(", ");
  return (
    <main id="main">
      <header className="wrap page-hero">
        <p className="eyebrow">Security</p>
        <h1>{TITLE}</h1>
        <p className="lead">
          Found a vulnerability in a WEFIK website, product or service? Thank
          you for telling us. This page explains how we work with security
          researchers, what you may test, and how to report an issue safely.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#report"
            className="bg-accent text-bg-primary inline-flex h-12 items-center rounded-full px-6 text-[15px] font-bold transition-transform hover:-translate-y-0.5"
          >
            Submit a report
          </a>
          <a
            href="/.well-known/security.txt"
            className="border-border text-text-primary hover:border-accent inline-flex h-12 items-center rounded-full border px-6 text-[15px] font-medium transition-colors"
          >
            security.txt
          </a>
        </div>
        <p className="lead mt-6">Last updated: {UPDATED}</p>
      </header>

      <section className="wrap pb-16" aria-label="At a glance">
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map(([Icon, title, text]) => (
            <li
              key={title}
              className="border-border bg-bg-card flex items-start gap-4 rounded-3xl border p-5"
            >
              <span className="bg-bg-secondary text-accent flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
                <Icon size={18} aria-hidden="true" />
              </span>
              <span>
                <span className="text-text-primary block font-bold">
                  {title}
                </span>
                <span className="text-text-muted text-sm">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="wrap grid gap-12 pb-24 lg:grid-cols-[240px_1fr]">
        <nav aria-label="On this page" className="h-max lg:sticky lg:top-28">
          <p className="brands-label mb-3">On this page</p>
          <ul className="space-y-1">
            {SECTIONS.map(([id, name]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="text-text-subtle hover:text-text-primary block py-1.5 text-sm"
                >
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="text-text-muted min-w-0 space-y-16 text-[16px] leading-[1.75]">
          <div className="max-w-3xl space-y-16">
            <section className="space-y-5">
              <h2 id="commitment" className={H2}>
                <span className="text-text-subtle mr-3 font-normal">01</span>
                Our commitment
              </h2>
              <p>
                {SEO.legalName} (&ldquo;WEFIK&rdquo;, &ldquo;we&rdquo;) builds
                websites, software and digital products for businesses and their
                customers. Keeping their data safe is part of the job. We
                welcome reports from security researchers, customers and anyone
                else who finds a weakness, and we treat every good-faith report
                seriously, quickly and respectfully.
              </p>
              <p>
                This policy sets out what you can test, how to do it without
                harming anyone, and what you can expect from us in return. By
                testing our systems or sending a report, you agree to follow it.
              </p>
            </section>

            <section className="space-y-5">
              <h2 id="scope" className={H2}>
                <span className="text-text-subtle mr-3 font-normal">02</span>
                Scope
              </h2>
              <p>
                You may test and report issues in the following systems that
                WEFIK owns and runs:
              </p>
              <ul className={LIST}>
                <li>
                  <strong>wefik.in</strong> and <strong>www.wefik.in</strong>:
                  our website, contact, audit and careers forms, and its APIs.
                </li>
                <li>
                  <strong>portal.wefik.in</strong>: our staff portal. Test only
                  the sign-in and public surfaces; do not try to guess or reuse
                  real staff passwords.
                </li>
                <li>
                  <strong>WEFIK products</strong>: {productNames}, at the live
                  addresses listed on each{" "}
                  <TransitionLink
                    href="/products"
                    className="text-accent underline"
                  >
                    product page
                  </TransitionLink>
                  .
                </li>
                <li>
                  Other subdomains of <strong>wefik.in</strong> that we operate.
                </li>
              </ul>
              <div className="bg-bg-secondary space-y-2 rounded-2xl p-5 text-[15px]">
                <p className="text-text-primary font-bold">
                  Websites we built for clients
                </p>
                <p>
                  Sites we design or maintain for clients belong to those
                  clients, so you need their permission to test them. If you
                  come across an issue on one anyway, report it here and choose
                  &ldquo;A website WEFIK built for a client&rdquo;. With your
                  consent, we will pass it to the owner and help fix it.
                </p>
              </div>
            </section>

            <section className="space-y-5">
              <h2 id="out-of-scope" className={H2}>
                <span className="text-text-subtle mr-3 font-normal">03</span>
                Out of scope
              </h2>
              <p>
                The following are not covered by this policy and will usually be
                closed without action:
              </p>
              <ul className={LIST}>
                {OUT_OF_SCOPE.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </section>

            <section className="space-y-5">
              <h2 id="rules" className={H2}>
                <span className="text-text-subtle mr-3 font-normal">04</span>
                Rules of engagement
              </h2>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-3">
                  <h3 className={H3}>Please do</h3>
                  <ul className={LIST}>
                    {DO.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-3">
                  <h3 className={H3}>Please don&apos;t</h3>
                  <ul className="list-disc space-y-2.5 pl-5 marker:text-red-500/70 [&>li]:pl-1">
                    {DONT.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <p>
                If you accidentally access personal data, stop, do not copy or
                share it, and tell us in your report what you saw.
              </p>
            </section>

            <section className="space-y-5">
              <h2 id="safe-harbour" className={H2}>
                <span className="text-text-subtle mr-3 font-normal">05</span>
                Safe harbour
              </h2>
              <p>
                If you make a good-faith effort to follow this policy, we will
                consider your research authorised, and:
              </p>
              <ul className={LIST}>
                <li>
                  we will not take legal action against you, or ask law
                  enforcement to act against you, for that research;
                </li>
                <li>
                  we will not treat it as a breach of our website terms, to the
                  extent those terms would otherwise forbid it;
                </li>
                <li>
                  if a third party takes action against you for research that
                  followed this policy, we will make it known that you acted
                  with our authorisation.
                </li>
              </ul>
              <p>
                Safe harbour applies only to systems in scope, and only while
                you follow the rules above. We cannot authorise testing of
                systems owned by others, such as our clients or service
                providers. If you are unsure whether something is allowed, ask
                us first at{" "}
                <a
                  href={`mailto:${SECURITY_EMAIL}`}
                  className="text-accent underline"
                >
                  {SECURITY_EMAIL}
                </a>
                .
              </p>
            </section>

            <section className="space-y-5">
              <h2 id="good-report" className={H2}>
                <span className="text-text-subtle mr-3 font-normal">06</span>
                Writing a good report
              </h2>
              <p>
                A clear report helps us confirm and fix the issue faster. The
                form below asks for:
              </p>
              <ul className={LIST}>
                <li>the product, URL or endpoint affected;</li>
                <li>
                  the type of vulnerability and how serious you think it is;
                </li>
                <li>
                  numbered steps to reproduce it, with the requests, payloads
                  and test accounts you used;
                </li>
                <li>what a real attacker could do with it;</li>
                <li>
                  screenshots, a short video or a proof of concept, if you have
                  them.
                </li>
              </ul>
              <p>
                Please send one issue per report, in English. If several issues
                chain together, describe the full chain in one report.
              </p>
            </section>

            <section className="space-y-5">
              <h2 id="process" className={H2}>
                <span className="text-text-subtle mr-3 font-normal">07</span>
                What happens next
              </h2>
              <p>
                Every report gets a reference number. These are the times we aim
                for; complex issues can take longer, and we will tell you if
                they do.
              </p>
              <div className="border-border overflow-hidden rounded-2xl border">
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">Response time targets</caption>
                  <thead className="bg-bg-secondary text-text-primary">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-bold">
                        Step
                      </th>
                      <th scope="col" className="px-4 py-3 font-bold">
                        Target
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {RESPONSE_TARGETS.map(([step, time]) => (
                      <tr key={step} className="border-border border-t">
                        <td className="px-4 py-3">{step}</td>
                        <td className="text-text-primary px-4 py-3 font-medium">
                          {time}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>
                We will confirm the issue, agree its severity with you, keep you
                updated while we fix it, and tell you when it is resolved. If we
                decide a report is out of scope or not a vulnerability, we will
                explain why.
              </p>
            </section>

            <section className="space-y-5">
              <h2 id="disclosure" className={H2}>
                <span className="text-text-subtle mr-3 font-normal">08</span>
                Disclosure and credit
              </h2>
              <p>
                We follow coordinated disclosure. Please keep the details
                private until we confirm a fix, or until 90 days after your
                report, whichever comes first. If we need more time, we will
                explain why and agree a new date with you. We may share the
                details sooner if an issue is already being exploited.
              </p>
              <p>
                We do not run a paid bug bounty at the moment, and nothing in
                this policy promises a reward. With your permission, we are
                happy to thank you publicly by name or handle once the issue is
                fixed, and to confirm your finding for your portfolio.
              </p>
            </section>

            <section className="space-y-5">
              <h2 id="data" className={H2}>
                <span className="text-text-subtle mr-3 font-normal">09</span>
                How we handle your report
              </h2>
              <p>
                Reports and attachments are stored privately and seen only by
                the people working on them. We use your contact details only to
                discuss your report and, if you ask, to credit you. We keep
                reports for as long as we need them to track the issue and our
                fix. See our{" "}
                <TransitionLink
                  href="/legal/privacy-policy"
                  className="text-accent underline"
                >
                  Privacy Policy
                </TransitionLink>{" "}
                for more on how we handle personal data.
              </p>
              <p>
                We may update this policy from time to time. The date at the top
                shows when it last changed.
              </p>
            </section>
          </div>

          <section className="space-y-6">
            <div className="max-w-3xl space-y-3">
              <h2 id="report" className={H2}>
                <span className="text-text-subtle mr-3 font-normal">10</span>
                Submit a report
              </h2>
              <p>
                Fields marked * are required. Do not include real personal data
                belonging to other people. Prefer email? Write to{" "}
                <a
                  href={`mailto:${SECURITY_EMAIL}`}
                  className="text-accent underline"
                >
                  {SECURITY_EMAIL}
                </a>{" "}
                with &ldquo;Security&rdquo; in the subject.
              </p>
            </div>
            <SecurityReportForm assets={AFFECTED_ASSETS} />
          </section>
        </article>
      </div>
    </main>
  );
}
