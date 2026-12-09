// Brand glyph for a social platform; colour follows currentColor.
export default function SocialIcon({ path, size = 20, className, title }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path d={path} />
    </svg>
  );
}
