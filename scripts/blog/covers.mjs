#!/usr/bin/env node
// Renders a 1440x810 JPEG cover for each article in content/blog that has no
// cover yet (or for the slugs given), from its title, category and type, in
// the WEFIK look: dark ground, lime accents, the W mark, the site's fonts.
// These are WEFIK's own artwork, so there is nothing to license.
//
//   node scripts/blog/covers.mjs            # missing covers only
//   node scripts/blog/covers.mjs slug ...   # (re)make these
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { parseArticle } from "./markdown.mjs";

const require = createRequire("/usr/lib/node_modules/");
const { chromium } = require("playwright");

const DIR = "content/blog";
const font = (f) =>
  `data:font/woff2;base64,${fs.readFileSync(f).toString("base64")}`;
const FONTS = {
  head: font("src/app/fonts/pangram-sans/PPPangramSans-Semibold.woff2"),
  mono: font("src/app/fonts/the-good-monolith/TheGoodMonolith.woff2"),
};
const MARK = fs.readFileSync("public/brand/wefik-mark.svg", "utf8");
const esc = (s = "") =>
  s.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]
  );

const LABELS = {
  concept: "Concept",
  guide: "Guide",
  product: "WEFIK product",
  trend: "Insight",
  case: "Case study",
};
const CATEGORY = {
  "ai-and-technology": "AI & Technology",
  "saas-and-technology": "SaaS & Technology",
  "e-commerce-and-fashion": "E-commerce",
  "healthcare-and-wellness": "Healthcare",
  education: "Education",
  "legal-and-professional-services": "Professional services",
  "corporate-business": "Business",
  services: "Web & digital",
  general: "WEFIK",
  "government-and-ngo": "Public sector",
};

// Each post gets one of a few layouts and accent positions, picked from its
// slug, so covers in the list don't look identical.
const hash = (s) =>
  [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

function html(a) {
  const h = hash(a.slug);
  const glowX = [15, 80, 60, 30][h % 4];
  const glowY = [20, 75, 30, 85][(h >> 3) % 4];
  const len = a.title.length;
  const size = len > 80 ? 64 : len > 60 ? 74 : len > 40 ? 86 : 98;
  return `<!doctype html><html><head><style>
@font-face{font-family:H;src:url(${FONTS.head})}
@font-face{font-family:M;src:url(${FONTS.mono})}
*{margin:0;box-sizing:border-box}
body{width:1440px;height:810px;background:#0a0a0a;color:#f9f9f9;font-family:H,sans-serif;overflow:hidden;position:relative}
.glow{position:absolute;inset:0;background:radial-gradient(900px 600px at ${glowX}% ${glowY}%,rgba(163,230,53,.28),transparent 60%),radial-gradient(700px 500px at ${100 - glowX}% ${100 - glowY}%,rgba(81,115,26,.35),transparent 65%)}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:72px 72px}
.wrap{position:absolute;inset:88px 96px;display:flex;flex-direction:column;justify-content:space-between}
.top{display:flex;align-items:center;gap:18px;font-family:M,monospace;font-size:22px;letter-spacing:.14em;text-transform:uppercase}
.tag{padding:10px 18px;border-radius:999px;background:#a3e635;color:#0f1a05}
.cat{color:#c8ccd4}
h1{font-size:${size}px;line-height:1.04;letter-spacing:-.025em;max-width:1180px;font-weight:600}
.foot{display:flex;align-items:center;justify-content:space-between;font-family:M,monospace;font-size:22px;letter-spacing:.14em;color:#c8ccd4;text-transform:uppercase}
.brand{display:flex;align-items:center;gap:16px;color:#f9f9f9}
.brand svg{width:56px;height:auto}
</style></head><body><div class="glow"></div><div class="grid"></div>
<div class="wrap">
<div class="top"><span class="tag">${esc(LABELS[a.type] ?? "Insight")}</span><span class="cat">${esc(CATEGORY[a.category] ?? "")}</span></div>
<h1>${esc(a.coverTitle || a.title)}</h1>
<div class="foot"><span class="brand">${MARK}<span>wefik.in</span></span><span>Real Life Genie of Your Idea</span></div>
</div></body></html>`;
}

const only = process.argv.slice(2);
const articles = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith(".md"))
  .map((f) => parseArticle(fs.readFileSync(path.join(DIR, f), "utf8")).meta)
  .filter(
    (a) =>
      a.slug &&
      (only.length
        ? only.includes(a.slug)
        : !fs.existsSync(path.join(DIR, `${a.slug}.jpg`)))
  );

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
for (const a of articles) {
  await page.setContent(html(a), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: path.join(DIR, `${a.slug}.jpg`),
    type: "jpeg",
    quality: 88,
  });
  console.log("cover:", a.slug);
}
await browser.close();
