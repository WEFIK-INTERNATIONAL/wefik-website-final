import { describe, expect, it } from "vitest";
import { ALL_PLATFORMS, PARTNER_GROUPS, PARTNER_NOTE } from "@/lib/partners";

describe("platforms we work with", () => {
  it("names every platform once", () => {
    const names = ALL_PLATFORMS.map((p) => p.name);
    expect(new Set(names).size).toBe(names.length);
    expect(names.length).toBeGreaterThan(8);
  });

  it("says what we do on each, so the list is readable text and not just logos", () => {
    for (const p of ALL_PLATFORMS) {
      expect(p.name).toBeTruthy();
      expect(p.role.length).toBeGreaterThan(10);
    }
  });

  it("gives every icon a drawable path and a colour", () => {
    for (const p of ALL_PLATFORMS.filter((x) => x.icon)) {
      expect(p.icon.path).toMatch(/^[Mm]/);
      expect(p.icon.hex).toMatch(/^[0-9A-F]{6}$/);
    }
  });

  it("keeps the trademark note, which has to ship beside the logos", () => {
    expect(PARTNER_NOTE).toMatch(/respective owners/i);
    expect(PARTNER_NOTE).toMatch(/endorsement/i);
  });

  it("claims no partnership or certification in the copy", () => {
    // A partner or certified badge may only be shown when the program issues
    // one. Until then nothing here may read as a claim to hold one.
    const copy = [
      ...PARTNER_GROUPS.map((g) => g.title),
      ...ALL_PLATFORMS.map((p) => `${p.name} ${p.role}`),
    ]
      .join(" ")
      .toLowerCase();
    for (const word of [
      "certified",
      "official partner",
      "premier",
      "accredited",
    ]) {
      expect(copy).not.toContain(word);
    }
  });

  it("groups every platform under a titled section", () => {
    expect(PARTNER_GROUPS.flatMap((g) => g.platforms)).toHaveLength(
      ALL_PLATFORMS.length
    );
    for (const g of PARTNER_GROUPS) expect(g.title).toBeTruthy();
  });
});
