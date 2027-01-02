import {
  siAngular,
  siFigma,
  siFramer,
  siNextdotjs,
  siNuxt,
  siPython,
  siReact,
  siSanity,
  siShopify,
  siStrapi,
  siSupabase,
  siVuedotjs,
  siWordpress,
} from "simple-icons";
import BrandStrip from "@/components/studio/BrandStrip";
import { getT } from "@/i18n/server";

const STACK = [
  { name: "Next.js", icon: siNextdotjs, type: "tight" },
  { name: "React", icon: siReact, type: "round" },
  { name: "Vue.js", icon: siVuedotjs, type: "heavy" },
  { name: "Nuxt", icon: siNuxt, type: "round" },
  { name: "ANGULAR", icon: siAngular, type: "condensed" },
  { name: "Python", icon: siPython, type: "tight" },
  { name: "SUPABASE", icon: siSupabase, type: "condensed" },
  { name: "Sanity", icon: siSanity, type: "heavy" },
  { name: "Strapi", icon: siStrapi, type: "round" },
  { name: "WordPress", icon: siWordpress, type: "round" },
  { name: "Shopify", icon: siShopify, type: "heavy" },
  { name: "Figma", icon: siFigma, type: "tight" },
  { name: "FRAMER", icon: siFramer, type: "condensed" },
];

// The same moving strip as higher up the page, with the full stack.
export default function TechStack() {
  const t = getT();
  return (
    <BrandStrip
      className="tech"
      label={t("home.tech.label", "Technology and tools we use")}
      brands={STACK}
    />
  );
}
