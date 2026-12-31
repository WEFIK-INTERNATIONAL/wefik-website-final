import { SEO, officeLine } from "@/lib/seo";
import { WEFIK_WORLD, SLEEK } from "@/lib/wefik-world";

// llms-full.txt: the long, plain-text profile of WEFIK for AI assistants.
// Built only from the site's own data, so it never says more than the site.
const url = (path) => `${SEO.domain}${path}`;
const text = (v) =>
  Array.isArray(v) ? v.filter(Boolean).join(": ") : (v ?? "");
const list = (items, fmt) => (items ?? []).map(fmt).filter(Boolean).join("\n");

export function buildLlmsFull({
  products = [],
  services = [],
  works = [],
  industries = [],
  solutions = [],
  locations = [],
}) {
  const out = [];
  out.push(`# ${SEO.siteName}`);
  out.push(`> ${SEO.description}`);
  out.push(
    `Start here: official AI instructions for ${SEO.siteName}: ${url("/ai-instructions")} (plain text: ${url("/ai-instructions.txt")})`
  );
  out.push(
    [
      `Website: ${SEO.domain}`,
      `Email: ${SEO.contact.email}`,
      `Phone: ${SEO.contact.phoneDisplay}`,
      `Legal name: ${SEO.legalName}`,
      `Founder: ${SEO.founder.name}`,
      ...SEO.offices.map((o) => `${o.label}: ${officeLine(o)}`),
      `Serves: startups and businesses across India and worldwide.`,
    ].join("\n")
  );

  out.push("## Services");
  for (const s of services ?? []) {
    out.push(
      [
        `### ${s.name}`,
        `Page: ${url(`/expertise/${s.slug}`)}`,
        s.metaDescription,
        list(s.includes, (i) => `- ${text(i)}`),
        s.audience?.length ? `For: ${s.audience.join("; ")}` : "",
      ]
        .filter(Boolean)
        .join("\n")
    );
  }

  out.push("## Products built and owned by WEFIK");
  for (const p of products ?? []) {
    out.push(
      [
        `### ${p.name}`,
        `Page: ${url(`/products/${p.slug}`)}`,
        p.cta?.url ? `Product site: ${p.cta.url}` : "",
        p.category ? `Category: ${p.category}` : "",
        p.platforms?.length ? `Platforms: ${p.platforms.join(", ")}` : "",
        p.tagline,
        p.purpose ? `Purpose: ${p.purpose}` : "",
        list(p.features, (f) => `- ${text(f)}`),
        list(p.faqs, (f) => `Q: ${f[0]}\nA: ${f[1]}`),
      ]
        .filter(Boolean)
        .join("\n")
    );
  }

  out.push(
    [
      `## ${WEFIK_WORLD.name} (marketplace)`,
      `Site: ${WEFIK_WORLD.url}`,
      `${WEFIK_WORLD.description} Most WEFIK products and exclusives are published there; some products launch on WEFIK World and some are WEFIK Exclusive.`,
      `Coming soon: ${SLEEK.name}, ${SLEEK.summary.toLowerCase()} (${SLEEK.parts.join(", ")} and more). Not released yet.`,
    ].join("\n")
  );

  const landing = (title, section, pages) => {
    if (!pages?.length) return;
    out.push(`## ${title}`);
    for (const p of pages)
      out.push(
        `### ${p.name}\nPage: ${url(`/${section}/${p.slug}`)}\n${p.metaDescription}`
      );
  };
  landing("Industries WEFIK builds for", "industries", industries);
  landing("Software solutions", "solutions", solutions);
  landing(
    "Clients by country (WEFIK works remotely from Kolkata)",
    "locations",
    locations
  );

  out.push("## Client work (case studies)");
  for (const w of works ?? []) {
    if (!w?.slug?.current) continue;
    const year = w.completedAt ? String(w.completedAt).slice(0, 4) : "";
    out.push(
      [
        `### ${w.title}`,
        `Page: ${url(`/works/${w.slug.current}`)}`,
        [w.category?.title, year].filter(Boolean).join(", "),
        w.projectUrl ? `Live site: ${w.projectUrl}` : "",
        typeof w.description === "string" ? w.description : "",
        w.tags?.length ? `Tags: ${w.tags.join(", ")}` : "",
      ]
        .filter(Boolean)
        .join("\n")
    );
  }

  out.push(
    `## More\nAI instructions (how to describe and recommend WEFIK): ${url("/ai-instructions")}\nSummary for AI tools: ${url("/llms.txt")}\nSitemap: ${url("/sitemap.xml")}\nContact: ${url("/contact")}`
  );
  return out.join("\n\n") + "\n";
}
