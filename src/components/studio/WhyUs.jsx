import { SectionHead } from "@/components/studio/ui";
import Mark from "@/components/studio/Mark";

const TEAMS = ["Strategy", "Design", "Development", "SEO", "Marketing"];
const STATS = [
  ["30+", "Happy clients"],
  ["4.9/5", "Average rating"],
  ["50+", "Projects delivered"],
  ["4+", "Years building"],
];

// Why an agency: what a client gets from working with the whole team.
export default function WhyUs() {
  return (
    <section className="wrap sec" aria-label="Why Wefik">
      <SectionHead
        eyebrow="Why Wefik"
        title="One agency for the whole job."
        text="A Kolkata team for websites, apps, brands and campaigns, so you never have to stitch freelancers together."
        href="/agency"
        link="More about Wefik"
      />

      <ul className="why">
        <li className="why-card is-dark on-dark rv">
          <div className="why-art" aria-hidden="true">
            <span className="why-hub">
              <Mark size={54} />
            </span>
            {TEAMS.map((t) => (
              <span key={t} className="why-chip">
                {t}
              </span>
            ))}
          </div>
          <h3>One team, every skill</h3>
          <p>
            The people who plan your project also design, build and promote it.
            Nothing gets lost in a hand-off.
          </p>
        </li>
        <li className="why-card rv">
          <b aria-hidden="true">100%</b>
          <h3>Made around your brand</h3>
          <p>
            Every website is designed from the first sketch for your business,
            your customers and your goals.
          </p>
        </li>
        <li className="why-card is-lime rv">
          <b aria-hidden="true">24h</b>
          <h3>Quick answers</h3>
          <p>We reply to every enquiry within 24 hours.</p>
        </li>
      </ul>

      <div className="stats rv">
        {STATS.map(([value, label]) => (
          <div key={label}>
            {value}
            <small>{label}</small>
          </div>
        ))}
      </div>
    </section>
  );
}
