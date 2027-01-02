import {
  Puzzle,
  Clapperboard,
  Receipt,
  Users,
  ShieldCheck,
  FolderCog,
  UtensilsCrossed,
  Bot,
} from "lucide-react";

const ICONS = {
  puzzle: Puzzle,
  clapperboard: Clapperboard,
  receipt: Receipt,
  users: Users,
  shield: ShieldCheck,
  folder: FolderCog,
  utensils: UtensilsCrossed,
  bot: Bot,
};

// Product mark. With a real `logo` (an image in public/products/<slug>/),
// the logo sits on a white app-icon tile of the same size, radius and shadow
// as the gradient tile, so it reads on every coloured card in both themes.
// `logoFit: "full"` shows icons that are already a square tile edge to edge.
// Without a logo: a gradient tile with the product's glyph.
// Also drawn inside client components (WorkFolder), so the translated
// `label` comes from the server parent; English is the default.
export default function ProductLogo({
  product,
  size = 56,
  className = "",
  label = `${product.name} logo`,
}) {
  const Icon = ICONS[product.icon] ?? Puzzle;
  const [from, to] = product.color;
  if (product.logo) {
    const full = product.logoFit === "full";
    return (
      <span
        role="img"
        aria-label={label}
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden ${className}`}
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.3,
          background: full ? "transparent" : "#ffffff",
          boxShadow: `0 10px 30px -12px ${from}`,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.logo}
          alt=""
          width={size}
          height={size}
          decoding="async"
          draggable={false}
          style={{
            width: full ? "100%" : "72%",
            height: full ? "100%" : "72%",
            objectFit: full ? "cover" : "contain",
          }}
        />
      </span>
    );
  }
  return (
    <span
      role="img"
      aria-label={label}
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden text-white shadow-lg ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        background: `linear-gradient(135deg, ${from}, ${to})`,
        boxShadow: `0 10px 30px -12px ${from}`,
      }}
    >
      <span
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.35), transparent 60%)",
        }}
      />
      <Icon size={size * 0.46} strokeWidth={2} className="relative" />
    </span>
  );
}
