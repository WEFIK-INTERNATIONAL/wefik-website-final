import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const dir = path.resolve(__dirname, "../../src/i18n");
const read = (p) => JSON.parse(fs.readFileSync(path.join(dir, p), "utf8"));
const en = read("catalog/en.json");
const enContent = read("catalog/en.content.json");
const vars = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join(",");

describe.each(["bn", "zh", "hi", "ar", "es"])("%s copy", (lang) => {
  const msgs = read(`messages/${lang}.json`);
  const content = read(`content/${lang}.json`);
  const written = Object.keys(msgs).length > 0;

  it.runIf(written)("has every string and nothing extra", () => {
    expect(Object.keys(en).filter((k) => !(k in msgs))).toEqual([]);
    expect(Object.keys(msgs).filter((k) => !(k in en))).toEqual([]);
  });

  it.runIf(written)("keeps placeholders like {n}", () => {
    const broken = Object.keys(en).filter(
      (k) => msgs[k] !== "" && vars(msgs[k]) !== vars(en[k])
    );
    expect(broken).toEqual([]);
  });

  it.runIf(written)("keeps list lengths in split lists", () => {
    const broken = Object.keys(en).filter(
      (k) =>
        en[k].includes("|") &&
        msgs[k].split("|").length !== en[k].split("|").length
    );
    expect(broken).toEqual([]);
  });

  it.runIf(Object.keys(content.services || {}).length > 0)(
    "mirrors service and product shapes",
    () => {
      for (const kind of ["services", "products"]) {
        for (const [slug, fields] of Object.entries(content[kind] || {})) {
          expect(enContent[kind][slug], `${kind}/${slug}`).toBeDefined();
          for (const [f, v] of Object.entries(fields)) {
            const e = enContent[kind][slug][f];
            if (Array.isArray(e))
              expect(v.length, `${kind}/${slug}.${f}`).toBe(e.length);
          }
        }
      }
    }
  );
});
