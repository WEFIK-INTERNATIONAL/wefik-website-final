import { ArrowRight } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import BookACall from "@/components/ui/BookACall";
import { ShellText } from "@/i18n/shell";

const CtaFace = ({ label }) => (
  <>
    <span>{label}</span>
    <span aria-hidden="true">
      <ArrowRight size={18} />
    </span>
  </>
);

// Primary action: opens the booking modal, or navigates when given an href.
export function Cta({
  href,
  label = <ShellText k="cta.book" en="Book a free call" />,
}) {
  if (href) {
    return (
      <TransitionLink href={href} className="cta">
        <CtaFace label={label} />
      </TransitionLink>
    );
  }
  return (
    <BookACall>
      <span className="cta">
        <CtaFace label={label} />
      </span>
    </BookACall>
  );
}

export function More({ href, children, accent }) {
  // other sites and same-page anchors get a plain link: the page wipe is
  // only for moving between our own pages
  const Link = /^(https?:|#)/.test(href) ? "a" : TransitionLink;
  return (
    <Link href={href} className={accent ? "more accent" : "more"}>
      <span>{children}</span>
      <ArrowRight size={16} aria-hidden="true" />
    </Link>
  );
}

export function SectionHead({ eyebrow, title, text, href, link }) {
  return (
    // the reveal observer may add "is-in" before a late section hydrates
    <div className="sec-head rv" suppressHydrationWarning>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      <div>
        <p className="lead">{text}</p>
        {href && (
          <More href={href} accent>
            {link}
          </More>
        )}
      </div>
    </div>
  );
}

export function PageHero({ eyebrow, title, text, children }) {
  return (
    <header className="wrap page-hero">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p className="lead">{text}</p>
      <div className="cta-row">
        <Cta />
        <More href="/contact#contact-form">
          <ShellText k="cta.message" en="Send a message" />
        </More>
      </div>
      {children}
    </header>
  );
}

export function Marquee({ children, time = 30, className = "" }) {
  return (
    <div className={`marquee ${className}`} style={{ "--t": `${time}s` }}>
      <div>
        {children}
        {/* second copy makes the loop seamless */}
        <div aria-hidden="true" style={{ display: "contents" }}>
          {children}
        </div>
      </div>
    </div>
  );
}
