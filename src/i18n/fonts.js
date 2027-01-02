import {
  Hind_Siliguri,
  Noto_Sans_Devanagari,
  IBM_Plex_Sans_Arabic,
} from "next/font/google";
import {
  ppNeueMontreal,
  pangramSans,
  bigShouldersDisplay,
  goodMonolith,
} from "@/app/fonts";

// Script fonts for the translated pages. Not preloaded: the browser only
// downloads the one a page actually uses. Chinese uses the system's own
// fonts (PingFang, Microsoft YaHei, Noto Sans SC), which every device has.
const bengali = Hind_Siliguri({
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false,
});
const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false,
});
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false,
});

const CJK =
  '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", "Noto Sans CJK SC"';

const SCRIPT = {
  bn: bengali.style.fontFamily,
  hi: devanagari.style.fontFamily,
  ar: arabic.style.fontFamily,
  zh: CJK,
};

/**
 * The site's font variables with the language's script font added after the
 * Latin one, so Latin words keep the brand fonts and the script uses a font
 * designed for it.
 */
export function fontVars(lang) {
  const script = SCRIPT[lang];
  if (!script) return {};
  // Script font straight after the brand font, before its generic
  // fallbacks (a monospace fallback would render the script unjoined).
  const add = (f) => {
    const [brand, ...rest] = f.style.fontFamily.split(",");
    return [brand, script, ...rest].map((x) => x.trim()).join(", ");
  };
  return {
    "--font-neue": add(ppNeueMontreal),
    "--font-pangram": add(pangramSans),
    "--font-big-shoulders": add(bigShouldersDisplay),
    "--font-monolith": add(goodMonolith),
  };
}
