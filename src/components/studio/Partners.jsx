import { PARTNER_GROUPS, PARTNER_NOTE } from "@/lib/partners";

// Static grid, not the marquee: the names and what we do on each are real
// text, so a reader and a crawler both get the same list.
export default function Partners({
  eyebrow = "Platforms",
  title = "Platforms we work with.",
  text = "The advertising, commerce and infrastructure platforms we build on and run for clients every week.",
}) {
  return (
    <section className="wrap sec pt-sec" aria-labelledby="platforms-title">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-4" id="platforms-title">
        {title}
      </h2>
      <p className="lead mt-3 max-w-2xl">{text}</p>

      <div className="pt-groups">
        {PARTNER_GROUPS.map((group) => (
          <section key={group.id} aria-labelledby={`pt-${group.id}`}>
            <h3 className="brands-label" id={`pt-${group.id}`}>
              {group.title}
            </h3>
            <ul className="pt-grid">
              {group.platforms.map(({ name, icon, role }) => (
                <li key={name} className="pt-card rv">
                  <span
                    className="pt-logo"
                    style={icon ? { "--mark": `#${icon.hex}` } : undefined}
                    aria-hidden="true"
                  >
                    {icon ? (
                      <svg viewBox="0 0 24 24" width="26" height="26">
                        <path d={icon.path} fill="currentColor" />
                      </svg>
                    ) : (
                      <b>{name.slice(0, 2)}</b>
                    )}
                  </span>
                  <span className="pt-name">{name}</span>
                  <span className="pt-role">{role}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="pt-note">{PARTNER_NOTE}</p>
    </section>
  );
}
