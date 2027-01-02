import {
  ArrowRight,
  CalendarClock,
  Link2,
  Mail,
  Phone,
  MapPin,
  PenLine,
  ShieldCheck,
} from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import LeadForm from "@/components/ui/LeadForm";
import SocialIcon from "@/components/ui/SocialIcon";
import Faq from "@/components/studio/Faq";
import BookACall from "@/components/ui/BookACall";
import Mark from "@/components/studio/Mark";
import { SOCIALS, LINKS_HUB } from "@/lib/socials";
import { SEO, officeLine, officeMapUrl } from "@/lib/seo";
import { getT } from "@/i18n/server";
import { localizedServices } from "@/i18n/content";

export default function ContactPage() {
  const t = getT();
  const services = localizedServices();
  const FAQS = [
    services[1].faqs[3],
    services[0].faqs[3],
    [
      t("contact.faq.call.q", "When can you call?"),
      t(
        "contact.faq.call.a",
        "Monday to Friday, 10am to 7pm IST. You can also pick a time with the booking button."
      ),
    ],
  ];
  // Service names in the page's language for the form's list; the form
  // still sends the English name.
  const serviceLabels = Object.fromEntries(
    localizedServices("en").map((s, i) => [s.name, services[i].name])
  );
  return (
    <main id="main">
      <header className="wrap page-hero ct-hero">
        <p className="eyebrow">{t("contact.hero.eyebrow", "Contact")}</p>
        <h1>
          {t("contact.hero.title", "Have an idea?")}{" "}
          <span className="prod-accent">
            {t("contact.hero.titleAccent", "Let's build it.")}
          </span>
        </h1>
        <p className="lead">
          {t(
            "contact.hero.lead",
            "Book a free call, call or email us, or send your project. We reply within 24 hours."
          )}
        </p>
        <p className="ct-reply">
          <i aria-hidden="true" />{" "}
          {t("contact.hero.reply", "Replies within 24 hours, Mon – Fri")}
        </p>
        <p className="sr-only">
          {t(
            "contact.hero.srOnly",
            "Contact WEFIK, a web design and development agency in Kolkata"
          )}
        </p>
      </header>

      <div className="wrap" id="contact-options">
        <div className="ct-cards">
          <div className="ct-card is-lime">
            <span className="ct-glow" aria-hidden="true" />
            <span className="ct-ico" aria-hidden="true">
              <CalendarClock size={22} />
            </span>
            <h3>{t("contact.cards.book.title", "Book a free call")}</h3>
            <p>
              {t(
                "contact.cards.book.text",
                "Pick a 30-minute slot that suits you."
              )}
            </p>
            <BookACall>
              <span className="ct-btn">
                {t("contact.cards.book.button", "Pick a time")}
                <i aria-hidden="true">
                  <ArrowRight size={16} />
                </i>
              </span>
            </BookACall>
          </div>
          <div className="ct-card is-cyan">
            <span className="ct-glow" aria-hidden="true" />
            <span className="ct-ico" aria-hidden="true">
              <Phone size={22} />
            </span>
            <h3>{t("contact.cards.call.title", "Call us")}</h3>
            <p>{t("contact.cards.call.text", "Mon – Fri, 10am – 7pm IST")}</p>
            <a className="ct-btn" href={`tel:${SEO.contact.phone}`}>
              <bdi dir="ltr">{SEO.contact.phoneDisplay}</bdi>
              <i aria-hidden="true">
                <ArrowRight size={16} />
              </i>
            </a>
          </div>
          <div className="ct-card is-rose">
            <span className="ct-glow" aria-hidden="true" />
            <span className="ct-ico" aria-hidden="true">
              <PenLine size={22} />
            </span>
            <h3>{t("contact.cards.message.title", "Send a message")}</h3>
            <p>
              {t(
                "contact.cards.message.text",
                "Tell us about your project in a few lines."
              )}
            </p>
            <a className="ct-btn" href="#contact-form">
              {t("contact.cards.message.button", "Write to us")}
              <i aria-hidden="true">
                <ArrowRight size={16} />
              </i>
            </a>
          </div>
        </div>

        <div className="ct-grid scroll-mt-28" id="contact-form">
          <div className="ct-form">
            <h2>{t("contact.form.title", "Tell us about your project")}</h2>
            <p className="ct-form-lead">
              {t(
                "contact.form.lead",
                "A few lines are enough. We will come back with questions, ideas and a clear next step."
              )}
            </p>
            <LeadForm source="contact" serviceLabels={serviceLabels} />
          </div>
          <aside className="ct-details">
            <span className="ct-glow" aria-hidden="true" />
            <Mark size={40} />
            <h3>{t("contact.details.title", "Contact details")}</h3>
            <a className="ct-line" href={`mailto:${SEO.contact.email}`}>
              <span aria-hidden="true">
                <Mail size={16} />
              </span>
              {SEO.contact.email}
            </a>
            {SEO.offices.map((o) => (
              <a
                key={o.label}
                className="ct-line"
                href={officeMapUrl(o)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span aria-hidden="true">
                  <MapPin size={16} />
                </span>
                <span>
                  <b>{o.label}</b>
                  {officeLine(o)}
                </span>
              </a>
            ))}
            <TransitionLink className="ct-line" href="/security">
              <span aria-hidden="true">
                <ShieldCheck size={16} />
              </span>
              <span>
                <b>
                  {t(
                    "contact.details.security.title",
                    "Found a vulnerability?"
                  )}
                </b>
                {t("contact.details.security.text", "Report a security issue")}
              </span>
            </TransitionLink>
            <div className="ct-social">
              {SOCIALS.map((s) => (
                <a
                  key={s.url}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                >
                  <SocialIcon path={s.iconPath} size={15} />
                </a>
              ))}
              <a
                href={LINKS_HUB.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t("contact.details.allLinks", "All WEFIK links")}
                title={t("contact.details.allLinks", "All WEFIK links")}
              >
                <Link2 size={15} aria-hidden="true" />
              </a>
            </div>
          </aside>
        </div>
      </div>

      <Faq items={FAQS} title={t("contact.faq.title", "Before you write.")} />
    </main>
  );
}
