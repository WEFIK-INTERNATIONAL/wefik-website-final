import { SectionHead } from "@/components/studio/ui";
import Mark from "@/components/studio/Mark";
import { getT } from "@/i18n/server";
import { m } from "@/i18n/t";

const TEAMS = [
  m("home.why.team.strategy", "Strategy"),
  m("home.why.team.design", "Design"),
  m("home.why.team.development", "Development"),
  m("home.why.team.seo", "SEO"),
  m("home.why.team.marketing", "Marketing"),
];
const STATS = [
  ["30+", m("home.why.stats.clients", "Happy clients")],
  ["4.9/5", m("home.why.stats.rating", "Average rating")],
  ["50+", m("home.why.stats.projects", "Projects delivered")],
  ["4+", m("home.why.stats.years", "Years building")],
];

// Why an agency: what a client gets from working with the whole team.
export default function WhyUs() {
  const t = getT();
  return (
    <section className="wrap sec" aria-label={t("home.why.aria", "Why Wefik")}>
      <SectionHead
        eyebrow={t("home.why.eyebrow", "Why Wefik")}
        title={t("home.why.title", "One agency for the whole job.")}
        text={t(
          "home.why.text",
          "A Kolkata team for websites, apps, brands and campaigns, so you never have to stitch freelancers together."
        )}
        href="/agency"
        link={t("home.why.link", "More about Wefik")}
      />

      <ul className="why">
        <li className="why-card is-dark on-dark rv">
          <div className="why-art" aria-hidden="true">
            <span className="why-hub">
              <Mark size={54} />
            </span>
            {TEAMS.map((team) => (
              <span key={team.key} className="why-chip">
                {t(team.key, team.en)}
              </span>
            ))}
          </div>
          <h3>{t("home.why.team.title", "One team, every skill")}</h3>
          <p>
            {t(
              "home.why.team.text",
              "The people who plan your project also design, build and promote it. Nothing gets lost in a hand-off."
            )}
          </p>
        </li>
        <li className="why-card rv">
          <b aria-hidden="true">100%</b>
          <h3>{t("home.why.brand.title", "Made around your brand")}</h3>
          <p>
            {t(
              "home.why.brand.text",
              "Every website is designed from the first sketch for your business, your customers and your goals."
            )}
          </p>
        </li>
        <li className="why-card is-lime rv">
          <b aria-hidden="true">24h</b>
          <h3>{t("home.why.reply.title", "Quick answers")}</h3>
          <p>
            {t(
              "home.why.reply.text",
              "We reply to every enquiry within 24 hours."
            )}
          </p>
        </li>
      </ul>

      <div className="stats rv">
        {STATS.map(([value, label]) => (
          <div key={label.key}>
            {value}
            <small>{t(label.key, label.en)}</small>
          </div>
        ))}
      </div>
    </section>
  );
}
