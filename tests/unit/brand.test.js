import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ALL_ASSETS, BRAND, COLOURS, LOGO_GROUPS, RULES } from "@/lib/brand";

const inPublic = (href) => path.join(process.cwd(), "public", href);
const isCloud = (href) => href.startsWith("https://res.cloudinary.com/bc6o8gyy/");
const hrefs = ALL_ASSETS.flatMap((a) => [
  a.preview,
  ...a.files.map((f) => f.href),
]).filter((href) => !isCloud(href));

describe("brand asset library", () => {
  it("ships every file it offers, so no download 404s", () => {
    const missing = hrefs.filter((href) => !existsSync(inPublic(href)));
    expect(missing).toEqual([]);
  });

  it("offers the downloadable kit, with a copy kept in the repository", () => {
    expect(isCloud(BRAND.kit)).toBe(true);
    expect(existsSync(inPublic("/brand/wefik-brand-kit.zip"))).toBe(true);
  });

  it("forces a download and names the file for every Cloudinary format", () => {
    for (const a of ALL_ASSETS.filter((x) => x.cloud)) {
      expect(a.files.map((f) => f.label)).toEqual(["PNG", "JPG", "WebP"]);
      for (const f of a.files) expect(f.href).toMatch(/fl_attachment:wefik-[a-z-]+\//);
    }
  });

  it("gives every asset a unique id and at least one file", () => {
    const ids = ALL_ASSETS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const asset of ALL_ASSETS)
      expect(asset.files.length).toBeGreaterThan(0);
  });

  it("writes alt text for every asset, which is also the image schema caption", () => {
    for (const asset of ALL_ASSETS) {
      expect(asset.alt.length).toBeGreaterThan(20);
      expect(asset.alt.toLowerCase()).toContain("wefik");
    }
  });

  it("keeps a raster asset's dimensions where the layout needs them", () => {
    for (const asset of ALL_ASSETS.filter((a) => a.opaque)) {
      expect(asset.width).toBeGreaterThan(0);
      expect(asset.height).toBeGreaterThan(0);
    }
  });

  it("states colours as six-digit hex, which is what the copy button writes", () => {
    for (const colour of COLOURS) expect(colour.hex).toMatch(/^#[0-9A-F]{6}$/);
  });

  it("covers the two tones the logo mark is drawn in", () => {
    const hexes = COLOURS.map((c) => c.hex);
    expect(hexes).toContain("#A3E635");
    expect(hexes).toContain("#51731A");
  });

  it("never lists a correct spelling of the name as a thing not to do", () => {
    // The don'ts used to read "Never ... Wefik Inc.", which looked like a ban
    // on "Wefik" itself. Wrong spellings break the word or add a suffix; the
    // word on its own must not appear in that list.
    for (const rule of RULES.dont) {
      expect(rule).not.toMatch(/\bWefik Inc\b/);
      expect(rule).not.toMatch(/\bWefik Corp\b/);
    }
  });

  it("says both WEFIK and Wefik are correct", () => {
    const dos = RULES.do.join(" ");
    expect(dos).toMatch(/\bWEFIK\b/);
    expect(dos).toMatch(/\bWefik\b/);
    expect(dos).toMatch(/both are correct/i);
  });

  it("groups every asset under a titled section", () => {
    const grouped = LOGO_GROUPS.flatMap((g) => g.assets);
    expect(grouped).toHaveLength(ALL_ASSETS.length);
    for (const group of LOGO_GROUPS) expect(group.title).toBeTruthy();
  });
});
