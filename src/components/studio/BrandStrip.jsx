import {
  siFigma,
  siFramer,
  siGithub,
  siNextdotjs,
  siReact,
  siShopify,
  siSupabase,
  siWordpress,
} from "simple-icons";
import { Marquee } from "@/components/studio/ui";

// Placeholders until real client logos arrive. These are tools, not clients, so
// the label says so; change both together.
const LABEL = "Tools and platforms we work with";
// `type` gives each wordmark its own look, as a row of real logos would.
const BRANDS = [
  { name: "Figma", icon: siFigma, type: "tight" },
  { name: "Shopify", icon: siShopify, type: "heavy" },
  { name: "WordPress", icon: siWordpress, type: "round" },
  { name: "FRAMER", icon: siFramer, type: "condensed" },
  { name: "Next.js", icon: siNextdotjs, type: "tight" },
  { name: "React", icon: siReact, type: "round" },
  { name: "GitHub", icon: siGithub, type: "heavy" },
  { name: "SUPABASE", icon: siSupabase, type: "condensed" },
];

export default function BrandStrip({
  label = LABEL,
  brands = BRANDS,
  className = "",
}) {
  // One run of the loop must be wider than the screen, or a gap shows.
  const run = [...brands, ...brands];
  return (
    <section className={`brands wrap ${className}`} aria-label={label}>
      <p className="brands-label">{label}</p>
      <ul className="sr-only">
        {brands.map((b) => (
          <li key={b.name}>{b.name}</li>
        ))}
      </ul>
      <div aria-hidden="true">
        <Marquee time={(75 * brands.length) / BRANDS.length}>
          {run.map(({ name, icon, type }, i) => (
            <span className={`brand brand-${type}`} key={`${name}-${i}`}>
              <svg
                viewBox="0 0 24 24"
                width="30"
                height="30"
                fill="currentColor"
              >
                <path d={icon.path} />
              </svg>
              {name}
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
