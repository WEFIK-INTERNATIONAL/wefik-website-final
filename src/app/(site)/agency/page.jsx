import { PageHero, Marquee } from "@/components/studio/ui";
import Mark from "@/components/studio/Mark";
import TransitionLink from "@/components/ui/TransitionLink";
import { SEO, officeLine, officeMapUrl } from "@/lib/seo";

const stats = [
  { value: 3, suffix: "+", label: "Years in the game" },
  { value: 60, suffix: "+", label: "Projects delivered" },
  { value: 40, suffix: "+", label: "Happy clients" },
  { value: 4, suffix: "", label: "Core team members" },
];

const values = [
  {
    title: "Craft over convenience",
    body: "We never take shortcuts. Every pixel, every line of code, every campaign beat is considered and deliberate.",
  },
  {
    title: "Bold by design",
    body: "Safe is invisible. We push creative boundaries to make brands impossible to ignore.",
  },
  {
    title: "Partners, not vendors",
    body: "Your goals become ours. We invest in outcomes, not just deliverables.",
  },
  {
    title: "Always evolving",
    body: "Digital never stands still. Neither do we. We track, refine, and adapt relentlessly.",
  },
];

const team = [
  { name: "Sk. Shahinur Islam", role: "Founder", since: "2022" },
  { name: "Sandip Samanta", role: "Co-Founder", since: "2022" },
  { name: "Supratik Sahis", role: "Head Designer", since: "2023" },
  { name: "Parthiv Sarker", role: "Lead Developer", since: "2023" },
];

const milestones = [
  {
    year: "2022",
    title: "Founded in Kolkata",
    body: "Wefik starts with two founders and one obsession: make things that actually work.",
  },
  {
    year: "2023",
    title: "The team grows",
    body: "A head designer and a lead developer join, and the studio takes on brand, product and engineering work end to end.",
  },
  {
    year: "Today",
    title: "Websites, apps & brands",
    body: "We design and build across web, product, branding and campaigns for clients across India.",
  },
];

const capabilities = [
  "Web Design",
  "Web Development",
  "Brand Identity",
  "Digital Products",
  "Motion Design",
  "Content & Campaigns",
  "UI/UX Research",
  "Shopify & WordPress",
];

const initials = (name) =>
  name
    .replace(/^Sk\.\s*/, "")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

export default function AgencyPage() {
  return (
    <main id="main">
      <PageHero
        eyebrow="About Wefik"
        title="A Kolkata studio that turns ideas into reality."
        text="We design and build websites, products, brands and campaigns for businesses across India."
      />

      <section className="wrap">
        <div className="stats" style={{ marginTop: 0 }}>
          {stats.map((s) => (
            <div key={s.label} className="rv">
              {s.value}
              {s.suffix}
              <small>{s.label}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap sec">
        <p className="eyebrow">Our story</p>
        <h2 className="mt-4 mb-8">How we got here.</h2>
        <ol className="border-border border-t">
          {milestones.map((m) => (
            <li
              key={m.year}
              className="border-border rv grid gap-2 border-b py-6 md:grid-cols-[180px_1fr]"
            >
              <span className="brands-label">{m.year}</span>
              <div>
                <h3 className="mb-2">{m.title}</h3>
                <p className="lead">{m.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="panel on-dark">
        <div className="wrap">
          <p className="eyebrow">Values</p>
          <h2>What we care about.</h2>
          <ul className="tiles">
            {values.map((v, i) => (
              <li key={v.title} className="tile rv">
                <b>{String(i + 1).padStart(2, "0")}</b>
                <h3>{v.title}</h3>
                <p>{v.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap sec">
        <div className="mb-8 flex items-center justify-between gap-6">
          <div>
            <p className="eyebrow">Team</p>
            <h2 className="mt-4">The people you work with.</h2>
          </div>
          <Mark size={120} />
        </div>
        <ul className="tiles">
          {team.map((t) => (
            <li key={t.name} className="tile rv">
              <b>Since {t.since}</b>
              <h3>{t.name}</h3>
              <p>{t.role}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          {SEO.offices.map((o) => (
            <a
              key={o.label}
              href={officeMapUrl(o)}
              target="_blank"
              rel="noopener noreferrer"
              className="more"
              style={{ display: "flex" }}
            >
              {o.label}: {officeLine(o)}
            </a>
          ))}
          <TransitionLink href="/careers" className="more accent">
            Join the team →
          </TransitionLink>
        </div>
      </section>

      <div className="wrap" style={{ paddingBottom: 72 }}>
        <Marquee className="tools">
          {capabilities.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </Marquee>
      </div>
    </main>
  );
}
