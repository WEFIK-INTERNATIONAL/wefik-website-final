// Builds the English catalog the language writers work from:
//   src/i18n/catalog/en.json          every t("key", "English") / m(...) string
//   src/i18n/catalog/en.content.json  service and product text, by slug
// and reports, per language, which keys are missing or no longer used.
//   node scripts/i18n-extract.mjs [--check]
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "src");
const OUT = path.join(SRC, "i18n", "catalog");
const LANGS = ["bn", "zh", "hi", "ar", "es"];

const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(jsx?|tsx?)$/.test(e.name)) files.push(p);
  }
})(SRC);

// t("key", "English") or m("key", "English"); either quote style, any
// whitespace (Prettier may break the call over lines).
const STR = `"((?:[^"\\\\]|\\\\.)*)"|'((?:[^'\\\\]|\\\\.)*)'`;
const CALL = new RegExp(`\\b[tm]\\(\\s*(?:${STR})\\s*,\\s*(?:${STR})`, "g");
const unescape = (s) =>
  JSON.parse(
    `"${s.replace(/\\'/g, "'").replace(/"/g, '\\"').replace(/\\\\"/g, '\\"')}"`
  );

const catalog = {};
const clash = [];
for (const f of files) {
  const text = fs.readFileSync(f, "utf8");
  for (const mm of text.matchAll(CALL)) {
    const key = mm[1] ?? mm[2];
    const raw = mm[3] ?? mm[4];
    if (!/^[a-z]+(\.[\w-]+)+$/.test(key)) continue;
    // nav, footer and shared buttons live in src/i18n/shell/*.json
    if (/^(nav|cta|closer|ft|lang|suggest)\.|^skip$/.test(key)) continue;
    let en;
    try {
      en = unescape(raw);
    } catch {
      en = raw;
    }
    if (catalog[key] && catalog[key] !== en)
      clash.push(
        `${key}: "${catalog[key]}" vs "${en}" (${path.relative(ROOT, f)})`
      );
    catalog[key] = en;
  }
}

// Page titles and descriptions (meta.<page>.title / .description).
const metaFile = path.join(OUT, "en.meta.json");
const meta = fs.existsSync(metaFile)
  ? JSON.parse(fs.readFileSync(metaFile, "utf8"))
  : {};
Object.assign(catalog, meta);

const sorted = Object.fromEntries(
  Object.entries(catalog).sort(([a], [b]) => a.localeCompare(b))
);
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(
  path.join(OUT, "en.json"),
  JSON.stringify(sorted, null, 1) + "\n"
);

// Services and products: the text fields each language may rewrite.
const { SERVICES } = await import(path.join(SRC, "lib", "services.js"));
const { PRODUCTS } = await import(path.join(SRC, "lib", "products.js"));
const S_FIELDS = [
  "name",
  "h1",
  "metaTitle",
  "metaDescription",
  "summary",
  "intro",
  "includes",
  "audience",
  "faqs",
];
const P_FIELDS = [
  "category",
  "platforms",
  "tagline",
  "headline",
  "metaTitle",
  "metaDescription",
  "story",
  "purpose",
  "features",
  "capabilities",
  "useCases",
  "faqs",
];
const take = (o, fields) =>
  Object.fromEntries(fields.filter((k) => o[k] != null).map((k) => [k, o[k]]));
const { INDUSTRIES } = await import(
  path.join(SRC, "lib", "landing", "industries.js")
);
const { SOLUTIONS } = await import(
  path.join(SRC, "lib", "landing", "solutions.js")
);
const { LOCATIONS } = await import(
  path.join(SRC, "lib", "landing", "locations.js")
);
const L_FIELDS = [
  "name",
  "metaTitle",
  "metaDescription",
  "h1",
  "intro",
  "challenges",
  "builds",
  "audience",
  "faqs",
  "ownTool",
];
const content = {
  industries: Object.fromEntries(
    INDUSTRIES.map((x) => [x.slug, take(x, L_FIELDS)])
  ),
  solutions: Object.fromEntries(
    SOLUTIONS.map((x) => [x.slug, take(x, L_FIELDS)])
  ),
  locations: Object.fromEntries(
    LOCATIONS.map((x) => [x.slug, take(x, L_FIELDS)])
  ),
  services: Object.fromEntries(
    SERVICES.map((s) => [s.slug, take(s, S_FIELDS)])
  ),
  products: Object.fromEntries(
    PRODUCTS.map((p) => [
      p.slug,
      { ...take(p, P_FIELDS), ctaLabel: p.cta?.label },
    ])
  ),
};
fs.writeFileSync(
  path.join(OUT, "en.content.json"),
  JSON.stringify(content, null, 1) + "\n"
);

console.log(
  `catalog: ${Object.keys(sorted).length} strings, ${JSON.stringify(sorted).length} chars; content ${JSON.stringify(content).length} chars`
);
if (clash.length)
  console.log("same key, different English:\n  " + clash.join("\n  "));

// The booking window can open from the navigation (outside a page's
// strings), so it carries its own small copy of its strings per language.
fs.mkdirSync(path.join(SRC, "i18n", "booking"), { recursive: true });
for (const l of LANGS) {
  const file = path.join(SRC, "i18n", "messages", `${l}.json`);
  const dict = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf8"))
    : {};
  const part = Object.fromEntries(
    Object.entries(dict).filter(([k]) => k.startsWith("client.booking."))
  );
  fs.writeFileSync(
    path.join(SRC, "i18n", "booking", `${l}.json`),
    JSON.stringify(part, null, 1) + "\n"
  );
}

let bad = clash.length > 0;
for (const l of LANGS) {
  const file = path.join(SRC, "i18n", "messages", `${l}.json`);
  const dict = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf8"))
    : {};
  const missing = Object.keys(sorted).filter((k) => !(k in dict));
  const unused = Object.keys(dict).filter((k) => !(k in sorted));
  console.log(
    `${l}: ${Object.keys(dict).length} written, ${missing.length} missing, ${unused.length} unused`
  );
  if (process.argv.includes("--check") && (missing.length || unused.length)) {
    bad = true;
    if (missing.length)
      console.log("  missing: " + missing.slice(0, 20).join(", "));
    if (unused.length)
      console.log("  unused: " + unused.slice(0, 20).join(", "));
  }
}
process.exit(bad && process.argv.includes("--check") ? 1 : 0);
