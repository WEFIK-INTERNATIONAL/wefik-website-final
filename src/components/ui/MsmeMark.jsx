import { UDYAM } from "@/lib/registrations";

// The MSME wordmark drawn in the surrounding text colour (a CSS mask over the
// transparent SVG), so it sits on light, dark and footer backgrounds alike.
export default function MsmeMark({ height = 18, className = "" }) {
  return (
    <span
      role="img"
      aria-label="MSME"
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{
        height,
        width: Math.round(height * (1188 / 246)),
        WebkitMask: `url(${UDYAM.logo}) center / contain no-repeat`,
        mask: `url(${UDYAM.logo}) center / contain no-repeat`,
      }}
    />
  );
}
