import localFont from "next/font/local";

export const ppNeueMontreal = localFont({
  src: [
    {
      path: "./fonts/neue-montral/ppneuemontreal-thin.woff2",
      weight: "100",
      style: "normal",
    },
    {
      path: "./fonts/neue-montral/ppneuemontreal-book.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/neue-montral/ppneuemontreal-italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "./fonts/neue-montral/ppneuemontreal-medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/neue-montral/ppneuemontreal-semibolditalic.woff2",
      weight: "600",
      style: "italic",
    },
    {
      path: "./fonts/neue-montral/ppneuemontreal-bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-neue",
  display: "swap",
  // Kept preloaded: without it the hero paragraph reflows when the font
  // arrives (mobile CLS 0.07 measured, with or without a metric-matched
  // fallback). Files are WOFF2 now, so the preloads are ~15% smaller.
  preload: true,
  adjustFontFallback: false,
  fallback: ["Arial", "sans-serif"],
});

export const pangramSans = localFont({
  src: [
    {
      path: "./fonts/pangram-sans/PPPangramSans-Thin.woff2",
      weight: "100",
      style: "normal",
    },
    {
      path: "./fonts/pangram-sans/PPPangramSans-Light.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "./fonts/pangram-sans/PPPangramSans-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/pangram-sans/PPPangramSans-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/pangram-sans/PPPangramSans-Semibold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/pangram-sans/PPPangramSans-Bold.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/pangram-sans/PPPangramSans-Extrabold.woff2",
      weight: "800",
      style: "normal",
    },
  ],
  variable: "--font-pangram",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  fallback: ["Arial", "sans-serif"],
});

export const bigShouldersDisplay = localFont({
  src: "./fonts/big-shoulders-display/BigShouldersDisplay.woff2",
  variable: "--font-big-shoulders",
  display: "swap",
  preload: false,

  adjustFontFallback: false,
  fallback: ["Arial", "sans-serif"],
});

export const goodMonolith = localFont({
  src: "./fonts/the-good-monolith/TheGoodMonolith.woff2",
  variable: "--font-monolith",
  weight: "400",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  fallback: ["Courier New", "monospace"],
});
