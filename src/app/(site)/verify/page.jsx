import { headers } from "next/headers";
import Link from "next/link";
import {
  SealCheck,
  SealWarning,
  SealQuestion,
  Prohibit,
} from "@phosphor-icons/react/dist/ssr";
import { checkRateLimit } from "@/lib/ai/ratelimit";
import { findByNumber } from "@/lib/documents/store";
import { publicView } from "@/lib/documents/model";
import { SEO, canonical } from "@/lib/seo";
import VerifyForm from "./VerifyForm";
import "./verify.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }) {
  const { n } = await searchParams;
  return {
    title: "Verify a WEFIK Document",
    description:
      "Check that a WEFIK offer letter, certificate, quotation or invoice is genuine. Enter its number and security code, or scan its QR code.",
    alternates: { canonical: canonical("/verify") },
    // Links from QR codes hold a security code: keep them out of search
    // engines and out of the address sent to other sites.
    referrer: "no-referrer",
    ...(n && { robots: { index: false, follow: false } }),
  };
}

const one = (v) => (typeof v === "string" ? v.trim().slice(0, 80) : "");
const day = (v) =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(v));

async function lookUp(number, code) {
  const h = await headers();
  const ip =
    h.get("x-real-ip") ||
    h.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown";
  try {
    if (!(await checkRateLimit("verify", ip)).success)
      return { result: "slow_down" };
    return publicView(await findByNumber(number), code);
  } catch (err) {
    console.error("[verify]", err?.message || err);
    return { result: "error" };
  }
}

const MESSAGES = {
  genuine: [
    "ok",
    SealCheck,
    "Genuine and valid",
    "WEFIK issued this document. Check that every detail below matches the copy you have.",
  ],
  old: [
    "ok",
    SealCheck,
    "Issued by WEFIK",
    "This is an older document, so only initials are shown. To confirm the full name, email us the number.",
  ],
  cancelled: [
    "bad",
    Prohibit,
    "Cancelled",
    "WEFIK issued this document, then cancelled it. Don't rely on it.",
  ],
  need_code: [
    "wait",
    SealQuestion,
    "Enter the security code",
    "This number exists. Add the code printed next to it to see the details.",
  ],
  wrong_code: [
    "bad",
    SealWarning,
    "The code doesn't match",
    "The number exists, but not with this code. Check for a typing mistake. If it's exactly what is printed, the document may be fake.",
  ],
  review: [
    "wait",
    SealQuestion,
    "Ask WEFIK about this one",
    "This older number needs to be checked by a person. Email us and we'll confirm it.",
  ],
  unknown: [
    "bad",
    SealWarning,
    "Not in our register",
    "WEFIK has no document with this number. Check for a typing mistake. If it's exactly what is printed, the document may be fake.",
  ],
  slow_down: [
    "wait",
    SealQuestion,
    "Too many checks",
    "Please wait a minute, then try again.",
  ],
  error: [
    "wait",
    SealQuestion,
    "We can't check right now",
    "This doesn't mean anything is wrong with the document. Try again in a few minutes.",
  ],
};

function Result({ view }) {
  const [tone, Icon, title, text] = MESSAGES[view.result];
  const facts = [
    ["Number", view.number],
    ["Document", view.type],
    ["Name", view.holder],
    ["For", view.title],
    ["Date", view.issued_on ? day(view.issued_on) : view.year],
  ].filter(([, v]) => v);
  return (
    <section
      className={`vf-result is-${tone}`}
      aria-labelledby="vf-title"
      role="status"
    >
      <Icon size={56} weight="duotone" aria-hidden="true" />
      <h2 id="vf-title">{title}</h2>
      <p>{text}</p>
      {view.number && (
        <dl>
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

export default async function VerifyPage({ searchParams }) {
  const params = await searchParams;
  const number = one(params.n);
  const code = one(params.c);
  const view = number ? await lookUp(number, code) : null;
  return (
    <main id="main">
      <header className="wrap page-hero vf-hero">
        <h1>
          Is this document{" "}
          <span className="prod-accent">really from WEFIK?</span>
        </h1>
        <p className="lead">
          Enter the number and security code printed on it, or scan its QR code.
        </p>
      </header>
      <div className="wrap vf-body">
        <VerifyForm key={`${number}|${code}`} number={number} code={code} />
        {view ? (
          <Result view={view} />
        ) : (
          <section className="vf-help" aria-label="Where to find the number">
            <div className="vf-sample" aria-hidden="true">
              <span>WFK-INT-26-00042</span>
              <span>K7M-4QX</span>
            </div>
            <p>
              The number and code are printed together on offer letters,
              certificates, quotations and invoices. Older documents may have
              only a number.
            </p>
          </section>
        )}
        <p className="vf-foot">
          Not sure about a document? Email{" "}
          <a href="mailto:info@wefik.in">info@wefik.in</a> or{" "}
          <Link href="/contact">contact {SEO.siteName}</Link>. We never ask for
          money to verify one.
        </p>
      </div>
    </main>
  );
}
