// The Wefik mark (two-tone W) used by the navbar, splash, ID card and closer.
export default function Mark({ size = 36, ...props }) {
  return (
    <svg
      viewBox="0 0 155.41 89.43"
      width={size}
      height={size * 0.575}
      aria-hidden="true"
      {...props}
    >
      <path
        fill="#A3E635"
        d="M116.72,89.43l-1.61-0.92L75.3,65.68L37.2,86.14c-1.91,1.02-4.28,0.16-5.08-1.85
          L9.34,27.6L0.28,5.05C-1.11,1.59,3-1.46,5.91,0.86L60.8,44.65L82.4,61.87l32.83,26.37L116.72,89.43z"
      />
      <path
        fill="#51731A"
        d="M149.72,0.47c3.21-1.73,6.81,1.56,5.37,4.92l-13.3,31l-19.48,47.96
          c-0.99,2.44-4.08,3.19-6.08,1.48L91.49,64.67l-23.72-20.2L149.72,0.47z"
      />
    </svg>
  );
}
