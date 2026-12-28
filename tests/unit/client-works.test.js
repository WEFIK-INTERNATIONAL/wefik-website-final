import { describe, it, expect } from "vitest";
import { CLIENT_WORKS, mergeWorks, getClientWork } from "@/lib/client-works";
import fs from "fs";
import path from "path";

describe("client works", () => {
  it("has unique slugs and the fields the works pages need", () => {
    const slugs = CLIENT_WORKS.map((w) => w.slug.current);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const w of CLIENT_WORKS) {
      expect(w.title).toBeTruthy();
      expect(w.description.length).toBeGreaterThan(60);
      expect(w.category.title).toBeTruthy();
      expect(Number.isNaN(Date.parse(w.completedAt))).toBe(false);
      expect(w.slug.current).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("points only at images in /public or WEFIK's own CMS image store", () => {
    for (const w of CLIENT_WORKS) {
      for (const img of [w.cover, ...(w.gallery ?? [])]) {
        if (img.src.startsWith("https://")) {
          expect(img.src).toMatch(
            /^https:\/\/cdn\.sanity\.io\/images\/31yqrqxn\/wefik-db\//
          );
          continue;
        }
        expect(
          fs.existsSync(path.join(process.cwd(), "public", img.src)),
          img.src
        ).toBe(true);
      }
    }
  });

  it("keeps CMS works, lets a CMS work win on the same slug, and sorts newest first", () => {
    const cms = [
      {
        title: "Old CMS",
        slug: { current: "old-cms" },
        completedAt: "2020-01-01",
      },
      {
        title: "CMS Bollywood",
        slug: { current: "bollywood-bites" },
        completedAt: "2021-01-01",
      },
    ];
    const merged = mergeWorks(cms);
    expect(
      merged.filter((w) => w.slug.current === "bollywood-bites")
    ).toHaveLength(1);
    expect(merged.find((w) => w.slug.current === "bollywood-bites").title).toBe(
      "CMS Bollywood"
    );
    expect(merged).toHaveLength(CLIENT_WORKS.length + 1);
    const times = merged.map((w) => Date.parse(w.completedAt));
    expect([...times].sort((a, b) => b - a)).toEqual(times);
  });

  it("works when the CMS is not configured", () => {
    expect(mergeWorks([])).toHaveLength(CLIENT_WORKS.length);
    expect(mergeWorks(null)).toHaveLength(CLIENT_WORKS.length);
    expect(getClientWork("salankara-store").title).toBe("Salankara.store");
    expect(getClientWork("nope")).toBeNull();
  });
});
