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

// Product mark: a gradient tile with the product's glyph. Pass `logo`
// (an image path in public/) on the product to use a real logo instead.
export default function ProductLogo({ product, size = 56, className = "" }) {
  const Icon = ICONS[product.icon] ?? Puzzle;
  const [from, to] = product.color;
  if (product.logo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={product.logo}
        alt={`${product.name} logo`}
        width={size}
        height={size}
        className={`shrink-0 rounded-2xl object-contain ${className}`}
      />
    );
  }
  return (
    <span
      role="img"
      aria-label={`${product.name} logo`}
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
