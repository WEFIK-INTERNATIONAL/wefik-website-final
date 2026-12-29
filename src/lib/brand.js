// Single source of truth for the public brand kit at /legal/brand-assets.
// The page, its structured data and the sitemap all read from here, so an
// asset added below shows up in the library, in Google Images and in the
// downloadable kit without touching three files.

export const BRAND = {
  name: "WEFIK",
  legalName: "WEFIK INTERNATIONAL LTD",
  wordmark: "wefik",
  tagline: "Real Life Genie of Your Idea",
  // Shown on the page and used as the licence terms in the ImageObject schema.
  licenceUrl: "/legal/brand-assets",
  // Served from the site: Cloudinary refuses ZIP delivery until "Allow
  // delivery of PDF and ZIP files" is on (copy also uploaded to
  // wefik/brand/wefik-brand-kit.zip there).
  kit: "/brand/wefik-brand-kit.zip",
  updated: "29 December 2026",
};

// Brand images stored on Cloudinary (folder wefik/brand). One upload per
// image; Cloudinary converts it to each download format on request, and
// fl_attachment makes the browser save the file instead of opening it.
const CLOUD = "https://res.cloudinary.com/bc6o8gyy/image/upload";
const cld = (id, t = "") => `${CLOUD}/${t ? `${t}/` : ""}wefik/brand/${id}`;
const cldFiles = (id) => [
  {
    label: "PNG",
    href: cld(id, `f_png,fl_attachment:${id}`),
    mime: "image/png",
    src: cld(`${id}.png`),
  },
  {
    label: "JPG",
    href: cld(id, `f_jpg,q_95,fl_attachment:${id}`),
    mime: "image/jpeg",
  },
  {
    label: "WebP",
    href: cld(id, `f_webp,q_90,fl_attachment:${id}`),
    mime: "image/webp",
  },
];

/** A full address for a file that may be on this site or on Cloudinary. */
export const absoluteAsset = (base, href) =>
  /^https?:\/\//.test(href) ? href : `${base}${href}`;

/** The plain image address of a file (for search engines), never a forced download. */
export const imageAddress = (f) => f.src ?? f.href;

// Groups of downloadable files. `alt` is the image alt text and the schema
// caption, so it is written for a reader, not stuffed with keywords.
export const LOGO_GROUPS = [
  {
    id: "primary",
    title: "Primary logo",
    note: "The mark and the wordmark locked up side by side. Use this wherever there is room — it is the version people recognise.",
    assets: [
      {
        id: "logo-h-dark",
        name: "Horizontal, dark",
        use: "On light backgrounds",
        alt: "WEFIK logo: the two-tone green W mark beside the wefik wordmark in black",
        preview: "/brand/wefik-logo-horizontal-dark.svg",
        tone: "light",
        files: [
          { label: "SVG", href: "/brand/wefik-logo-horizontal-dark.svg" },
          { label: "PNG", href: "/brand/wefik-logo-horizontal-dark-1024.png" },
        ],
      },
      {
        id: "logo-h-light",
        name: "Horizontal, light",
        use: "On dark backgrounds",
        alt: "WEFIK logo: the two-tone green W mark beside the wefik wordmark in white",
        preview: "/brand/wefik-logo-horizontal-light.svg",
        tone: "dark",
        files: [
          { label: "SVG", href: "/brand/wefik-logo-horizontal-light.svg" },
          { label: "PNG", href: "/brand/wefik-logo-horizontal-light-1024.png" },
        ],
      },
      {
        id: "logo-v-dark",
        name: "Stacked, dark",
        use: "Narrow or square spaces",
        alt: "WEFIK logo stacked: the two-tone green W mark above the wefik wordmark in black",
        preview: "/brand/wefik-logo-stacked-dark.svg",
        tone: "light",
        files: [
          { label: "SVG", href: "/brand/wefik-logo-stacked-dark.svg" },
          { label: "PNG", href: "/brand/wefik-logo-stacked-dark-1024.png" },
        ],
      },
      {
        id: "logo-v-light",
        name: "Stacked, light",
        use: "Narrow spaces on dark",
        alt: "WEFIK logo stacked: the two-tone green W mark above the wefik wordmark in white",
        preview: "/brand/wefik-logo-stacked-light.svg",
        tone: "dark",
        files: [
          { label: "SVG", href: "/brand/wefik-logo-stacked-light.svg" },
          { label: "PNG", href: "/brand/wefik-logo-stacked-light-1024.png" },
        ],
      },
    ],
  },
  {
    id: "mark",
    title: "Logo mark",
    note: "The W on its own. Use it for avatars, app icons and favicons, or anywhere the full logo would be unreadable.",
    assets: [
      {
        id: "mark-colour",
        name: "Mark, full colour",
        use: "The default mark",
        alt: "WEFIK logo mark: a W drawn as two triangles, one lime green and one deep olive",
        preview: "/brand/wefik-mark.svg",
        tone: "light",
        files: [
          { label: "SVG", href: "/brand/wefik-mark.svg" },
          { label: "PNG 1024", href: "/brand/wefik-mark-1024.png" },
          { label: "PNG 512", href: "/brand/wefik-mark-512.png" },
        ],
      },
      {
        id: "mark-3d",
        name: "Mark, 3D glass",
        use: "Hero art and decks",
        alt: "WEFIK 3D logo: the W mark rendered as glossy green glass",
        preview: "/brand/wefik-glass.webp",
        tone: "light",
        raster: true,
        files: [
          { label: "PNG", href: "/brand/wefik-3d-glass.png" },
          { label: "WebP", href: "/brand/wefik-glass.webp" },
        ],
      },
      {
        id: "mark-white",
        name: "Mark, white",
        use: "One colour on dark",
        alt: "WEFIK logo mark in solid white",
        preview: "/brand/wefik-mark-white.svg",
        tone: "dark",
        files: [
          { label: "SVG", href: "/brand/wefik-mark-white.svg" },
          { label: "PNG", href: "/brand/wefik-mark-white-1024.png" },
        ],
      },
      {
        id: "mark-black",
        name: "Mark, black",
        use: "One colour on light",
        alt: "WEFIK logo mark in solid black",
        preview: "/brand/wefik-mark-black.svg",
        tone: "light",
        files: [
          { label: "SVG", href: "/brand/wefik-mark-black.svg" },
          { label: "PNG", href: "/brand/wefik-mark-black-1024.png" },
        ],
      },
      {
        id: "mark-lime",
        name: "Mark, lime",
        use: "One colour, brand green",
        alt: "WEFIK logo mark in solid brand lime green",
        preview: "/brand/wefik-mark-lime.svg",
        tone: "dark",
        files: [{ label: "SVG", href: "/brand/wefik-mark-lime.svg" }],
      },
    ],
  },
  {
    id: "wordmark",
    title: "Wordmark",
    note: "The name on its own, set in PP Neue Montreal Medium and converted to outlines, so it needs no font to render.",
    assets: [
      {
        id: "word-black",
        name: "Wordmark, black",
        use: "On light backgrounds",
        alt: "The WEFIK wordmark in black lowercase letters",
        preview: "/brand/wefik-wordmark-black.svg",
        tone: "light",
        files: [{ label: "SVG", href: "/brand/wefik-wordmark-black.svg" }],
      },
      {
        id: "word-white",
        name: "Wordmark, white",
        use: "On dark backgrounds",
        alt: "The WEFIK wordmark in white lowercase letters",
        preview: "/brand/wefik-wordmark-white.svg",
        tone: "dark",
        files: [{ label: "SVG", href: "/brand/wefik-wordmark-white.svg" }],
      },
    ],
  },
  {
    id: "banners",
    title: "Banners and social images",
    note: "Ready-made covers at the sizes the platforms ask for. Crop them if you must, but keep the clear space around the logo.",
    wide: true,
    assets: [
      {
        id: "banner-dark",
        name: "Brand banner, dark",
        use: "1200 × 630 — link previews, slides",
        alt: "WEFIK brand banner: the logo and the line Real Life Genie of Your Idea on a dark green background",
        preview: "/brand/wefik-banner-1200x630.png",
        tone: "dark",
        raster: true,
        opaque: true,

        width: 1200,
        height: 630,
        files: [{ label: "PNG", href: "/brand/wefik-banner-1200x630.png" }],
      },
      {
        id: "banner-light",
        name: "Brand banner, light",
        use: "1200 × 630 — light decks and docs",
        alt: "WEFIK brand banner on a light background with the logo and the tagline",
        preview: "/brand/wefik-banner-1200x630-light.png",
        tone: "light",
        raster: true,
        opaque: true,

        width: 1200,
        height: 630,
        files: [
          { label: "PNG", href: "/brand/wefik-banner-1200x630-light.png" },
        ],
      },
      {
        id: "banner-header",
        name: "Social header",
        use: "1500 × 500 — X and LinkedIn covers",
        alt: "WEFIK social header banner, 1500 by 500 pixels, logo centred on dark green",
        preview: "/brand/wefik-banner-1500x500.png",
        tone: "dark",
        raster: true,
        opaque: true,

        width: 1500,
        height: 500,
        files: [{ label: "PNG", href: "/brand/wefik-banner-1500x500.png" }],
      },
      {
        id: "profile-square",
        name: "Square profile image",
        use: "1080 × 1080 — avatars and posts",
        alt: "Square WEFIK profile image with the logo mark and wordmark on dark green",
        preview: "/brand/wefik-profile-1080x1080.png",
        tone: "dark",
        raster: true,
        opaque: true,

        width: 1080,
        height: 1080,
        files: [{ label: "PNG", href: "/brand/wefik-profile-1080x1080.png" }],
      },
      {
        id: "app-icon",
        name: "App icon",
        use: "512 × 512 — favicons and app tiles",
        alt: "WEFIK app icon, the logo mark on a square tile",
        preview: "/icon-512.png",
        tone: "light",
        raster: true,
        width: 512,
        height: 512,
        files: [
          { label: "PNG 512", href: "/icon-512.png" },
          { label: "PNG 192", href: "/icon-192.png" },
          { label: "ICO", href: "/brand/wefik-favicon.ico" },
        ],
      },
    ],
  },
  {
    id: "print",
    title: "Business card and backgrounds",
    note: "High-resolution artwork for print and screens. Download it in the format you need; the files are stored on our image service at full size.",
    wide: true,
    assets: [
      {
        id: "business-card",
        name: "Business card back",
        use: "2000 × 1146 — address, phone, email and QR code, for both cards",
        alt: "WEFIK business card: the WEFIK logo, the Kolkata office address, phone number, email, website and a lime QR code on black",
        preview: cld("wefik-business-card", "f_auto,q_auto,w_1200"),
        tone: "dark",
        raster: true,
        opaque: true,
        cloud: true,
        width: 2000,
        height: 1146,
        files: cldFiles("wefik-business-card"),
      },
      {
        id: "glass-mark-dark",
        name: "Business card front, 3D glass logo",
        use: "2000 × 1146 — also for slides, screens and wallpapers",
        alt: "The WEFIK W mark as two glossy green glass triangles on a black background",
        preview: cld("wefik-glass-mark-dark", "f_auto,q_auto,w_1200"),
        tone: "dark",
        raster: true,
        opaque: true,
        cloud: true,
        width: 2000,
        height: 1146,
        files: cldFiles("wefik-glass-mark-dark"),
      },
      {
        id: "flat-mark-dark",
        name: "Business card front, flat logo",
        use: "5340 × 3060 — the final card for print",
        alt: "The WEFIK W mark in flat lime green and deep olive, centred on a black background",
        preview: cld("wefik-flat-mark-dark", "f_auto,q_auto,w_1200"),
        tone: "dark",
        raster: true,
        opaque: true,
        cloud: true,
        width: 5340,
        height: 3060,
        files: cldFiles("wefik-flat-mark-dark"),
      },
    ],
  },
];

export const ALL_ASSETS = LOGO_GROUPS.flatMap((g) => g.assets);

// Brand colours. `hex` is what the copy button writes; the rest are shown
// so a designer can paste straight into Figma, CSS or a print spec.
export const COLOURS = [
  {
    id: "lime",
    name: "Wefik Lime",
    role: "Primary accent. Buttons, highlights, the light half of the mark.",
    hex: "#A3E635",
    rgb: "163, 230, 53",
    hsl: "82, 78%, 55%",
    cmyk: "29, 0, 77, 10",
    onLight: false,
  },
  {
    id: "olive",
    name: "Deep Olive",
    role: "The dark half of the mark, and headings on lime.",
    hex: "#51731A",
    rgb: "81, 115, 26",
    hsl: "83, 63%, 28%",
    cmyk: "30, 0, 77, 55",
    onLight: true,
  },
  {
    id: "forest",
    name: "Forest",
    role: "Accent on light backgrounds — links and eyebrows.",
    hex: "#3F5C10",
    rgb: "63, 92, 16",
    hsl: "83, 70%, 21%",
    cmyk: "32, 0, 83, 64",
    onLight: true,
  },
  {
    id: "ink",
    name: "Ink",
    role: "Body text and the one-colour logo on light.",
    hex: "#1C1C1C",
    rgb: "28, 28, 28",
    hsl: "0, 0%, 11%",
    cmyk: "0, 0, 0, 89",
    onLight: true,
  },
  {
    id: "paper",
    name: "Paper",
    role: "Light background.",
    hex: "#F9F9F9",
    rgb: "249, 249, 249",
    hsl: "0, 0%, 98%",
    cmyk: "0, 0, 0, 2",
    onLight: false,
  },
  {
    id: "night",
    name: "Night",
    role: "Dark background.",
    hex: "#0A0A0A",
    rgb: "10, 10, 10",
    hsl: "0, 0%, 4%",
    cmyk: "0, 0, 0, 96",
    onLight: true,
  },
];

export const TYPEFACES = [
  {
    id: "neue",
    name: "PP Neue Montreal",
    role: "Headings and body",
    note: "Medium (500) for headings, Book (400) for body. Tracking −0.025em on headings.",
    sample: "Real Life Genie of Your Idea",
    css: "font-family: 'PP Neue Montreal', Arial, sans-serif;",
    licence: "Licensed from Pangram Pangram. Not redistributed in this kit.",
  },
  {
    id: "monolith",
    name: "The Good Monolith",
    role: "Eyebrows and labels",
    note: "Uppercase, 12px, letter-spacing 0.08em.",
    sample: "DIGITAL AGENCY · KOLKATA",
    css: "font-family: 'The Good Monolith', 'Courier New', monospace;",
    licence: "Display face. Not redistributed in this kit.",
  },
];

export const RULES = {
  do: [
    "Use the SVG wherever you can — it stays sharp at every size.",
    "Leave clear space around the logo of at least the height of the mark.",
    "Keep the mark at 24px tall or more on screen, 8mm or more in print.",
    "Pick the light logo on dark backgrounds and the dark logo on light ones.",
    "Write us as WEFIK or Wefik — both are correct, so use whichever suits your copy. The wordmark artwork is lowercase wefik.",
  ],
  dont: [
    "Do not recolour the logo, add gradients to it, or swap the two greens.",
    "Do not stretch, squash, rotate or add a shadow, outline or glow.",
    "Do not rebuild the lock-up — never re-set the wordmark in another font.",
    "Do not place the logo on a busy photo or a colour that fights the greens.",
    "Do not break the word up: no hyphen and no capital letter in the middle, so We-Fik and WeFik are wrong.",
    "Do not add Inc. or Corp. to the name. The company is WEFIK INTERNATIONAL LTD.",
    "Do not use our logo to suggest WEFIK endorses or partners with you unless we have said so in writing.",
  ],
};
