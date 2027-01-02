import Image from "next/image";
import { ArrowRight } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import ProductLogo from "@/components/products/ProductLogo";

// A project shown as a folder: three "files" fanned behind a frosted pocket.
export default function WorkFolder({
  href,
  title,
  subtitle,
  badge,
  image,
  imageAlt,
  product,
}) {
  const file = (side, position) => (
    <span
      className={`fc-file ${side}`}
      aria-hidden="true"
      style={
        !image && product
          ? {
              background: `linear-gradient(160deg, ${product.color[side === "c" ? 0 : 1]}, ${product.color[side === "c" ? 1 : 0]})`,
            }
          : undefined
      }
    >
      {image && (
        <Image
          src={image}
          // Named once (centre file) so image search can read it; the side
          // files repeat the same picture. Translated pages pass imageAlt.
          alt={side === "c" ? (imageAlt ?? `${title}: project preview`) : ""}
          fill
          sizes="220px"
          unoptimized
          style={{ objectPosition: position }}
        />
      )}
    </span>
  );

  return (
    <TransitionLink href={href} className="fc" aria-label={title}>
      <span className="fc-plate" style={{ display: "block" }}>
        <span className="fc-back" aria-hidden="true" />
        {file("l", "left")}
        {file("c", "center")}
        {file("r", "right")}
        <span className="fc-panel">
          <span className="fc-info">
            {title}
            <small>{subtitle}</small>
          </span>
          {product && (
            <span className="fc-logo">
              <ProductLogo product={product} size={64} />
            </span>
          )}
          <span className="fc-badge">{badge}</span>
          <span className="fc-btn" aria-hidden="true">
            <ArrowRight size={20} />
          </span>
        </span>
      </span>
    </TransitionLink>
  );
}
