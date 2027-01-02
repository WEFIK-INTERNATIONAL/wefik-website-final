import { PARTNER_GROUPS, PARTNER_NOTE } from "@/lib/partners";
import { getT } from "@/i18n/server";
import { m } from "@/i18n/t";

// Translation keys for the text in @/lib/partners. The English shown is
// always the data's own text; these only name it for the other languages.
const GROUP_TEXT = {
  advertising: m(
    "agency.partners.group.advertising",
    "Advertising and measurement"
  ),
  commerce: m("agency.partners.group.commerce", "Commerce and content"),
  platform: m("agency.partners.group.platform", "Hosting, data and reviews"),
};
const ROLE_TEXT = {
  "Google Ads": m(
    "agency.partners.role.googleAds",
    "Search, display and shopping campaigns"
  ),
  "Google AdSense": m(
    "agency.partners.role.adsense",
    "Ad placement and monetisation for publisher sites"
  ),
  Meta: m("agency.partners.role.meta", "Facebook and Instagram campaigns"),
  "Google Analytics": m(
    "agency.partners.role.analytics",
    "Tracking, events and reporting"
  ),
  Shopify: m("agency.partners.role.shopify", "Store builds, themes and apps"),
  WordPress: m(
    "agency.partners.role.wordpress",
    "Sites, custom themes and maintenance"
  ),
  Razorpay: m(
    "agency.partners.role.razorpay",
    "Payments and subscriptions in India"
  ),
  Sanity: m(
    "agency.partners.role.sanity",
    "Headless content for the sites we build"
  ),
  Cloudflare: m("agency.partners.role.cloudflare", "DNS, CDN and protection"),
  Vercel: m("agency.partners.role.vercel", "Deployment and edge hosting"),
  Supabase: m("agency.partners.role.supabase", "Databases, auth and storage"),
  Trustindex: m("agency.partners.role.trustindex", "Verified client reviews"),
};
const NOTE = m(
  "agency.partners.note",
  "All product names, logos and brands are the property of their respective owners and are used here to say which platforms we work on. Their use does not imply any endorsement or affiliation."
);

// Static grid, not the marquee: the names and what we do on each are real
// text, so a reader and a crawler both get the same list.
export default function Partners({ eyebrow, title, text }) {
  const t = getT();
  // Text for a data string: its language version if one is written for
  // that exact English, otherwise the data's English as it is.
  const tr = (entry, en) => (entry && entry.en === en ? t(entry.key, en) : en);
  const eyebrowText = eyebrow ?? t("agency.partners.eyebrow", "Platforms");
  const titleText =
    title ?? t("agency.partners.title", "Platforms we work with.");
  const leadText =
    text ??
    t(
      "agency.partners.text",
      "The advertising, commerce and infrastructure platforms we build on and run for clients every week."
    );
  return (
    <section className="wrap sec pt-sec" aria-labelledby="platforms-title">
      <p className="eyebrow">{eyebrowText}</p>
      <h2 className="mt-4" id="platforms-title">
        {titleText}
      </h2>
      <p className="lead mt-3 max-w-2xl">{leadText}</p>

      <div className="pt-groups">
        {PARTNER_GROUPS.map((group) => (
          <section key={group.id} aria-labelledby={`pt-${group.id}`}>
            <h3 className="brands-label" id={`pt-${group.id}`}>
              {tr(GROUP_TEXT[group.id], group.title)}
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
                  <span className="pt-role">{tr(ROLE_TEXT[name], role)}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="pt-note">{tr(NOTE, PARTNER_NOTE)}</p>
    </section>
  );
}
