import { describe, it, expect } from "vitest";
import {
  cleanTagList,
  pickTags,
  rejection,
  applyRating,
  averageRating,
  filterApps,
  isExpired,
  deletionRecord,
  validScore,
} from "@/lib/careers/model";

describe("careers rules", () => {
  it("cleans the tag list and refuses junk", () => {
    expect(
      cleanTagList([" Strong  portfolio ", "kolkata", "Kolkata"]).tags
    ).toEqual(["Strong portfolio", "kolkata"]);
    expect(cleanTagList(["<script>"]).error).toBeTruthy();
    expect(
      cleanTagList(Array.from({ length: 31 }, (_, i) => `t${i}`)).error
    ).toBeTruthy();
  });
  it("only allows tags from the list, matching case", () => {
    expect(pickTags(["strong portfolio"], ["Strong portfolio"]).tags).toEqual([
      "Strong portfolio",
    ]);
    expect(pickTags(["VIP"], ["Strong portfolio"]).error).toBeTruthy();
  });
  it("needs a known rejection reason; email is opt-in", () => {
    expect(rejection({ reason: "not_a_fit" })).toEqual({
      reason: "not_a_fit",
      note: "",
      email: false,
    });
    expect(rejection({ reason: "x" }).error).toBeTruthy();
    expect(rejection({ reason: "other", email: "yes" }).email).toBe(false);
  });
  it("keeps one rating per reviewer and averages", () => {
    let r = applyRating([], { byId: "a", byName: "A", score: 4 }, "t");
    r = applyRating(r, { byId: "b", byName: "B", score: 5 }, "t");
    r = applyRating(r, { byId: "a", byName: "A", score: 2 }, "t");
    expect(r.map((x) => x.score)).toEqual([5, 2]);
    expect(averageRating(r)).toBe(3.5);
    expect(applyRating(r, { byId: "b", score: 0 })).toHaveLength(1);
    expect(averageRating([])).toBeNull();
    expect(validScore(6)).toBe(false);
  });
  it("filters by search, stage, tag, rating and archive", () => {
    const apps = [
      {
        _id: "1",
        fullName: "Asha",
        email: "a@x.in",
        status: "new",
        tags: ["Kolkata"],
        ratings: [{ score: 5 }],
      },
      {
        _id: "2",
        fullName: "Ravi",
        email: "r@x.in",
        status: "rejected",
        archived: true,
      },
    ];
    expect(filterApps(apps).map((a) => a._id)).toEqual(["1"]);
    expect(filterApps(apps, { archived: "only" }).map((a) => a._id)).toEqual([
      "2",
    ]);
    expect(
      filterApps(apps, { q: "ravi", archived: true }).map((a) => a._id)
    ).toEqual(["2"]);
    expect(filterApps(apps, { tag: "Kolkata", minRating: 4 })).toHaveLength(1);
    expect(filterApps(apps, { minRating: 4, archived: true })).toHaveLength(1);
  });
  it("expires only rejected or withdrawn candidates after 12 months", () => {
    const now = new Date("2027-12-31T00:00:00Z");
    expect(
      isExpired({ status: "rejected", _updatedAt: "2026-12-01T00:00:00Z" }, now)
    ).toBe(true);
    expect(
      isExpired({ status: "rejected", _updatedAt: "2027-06-01T00:00:00Z" }, now)
    ).toBe(false);
    expect(
      isExpired({ status: "hired", _updatedAt: "2020-01-01T00:00:00Z" }, now)
    ).toBe(false);
  });
  it("logs deletions without personal data", () => {
    const rec = deletionRecord({
      _id: "applications.1",
      fullName: "Asha",
      email: "a@x.in",
      phone: "1",
      jobTitle: "Dev",
      status: "rejected",
    });
    expect(JSON.stringify(rec)).not.toMatch(/Asha|a@x\.in/);
  });
});

import { normalizeApp } from "@/lib/careers/model";
describe("normalizeApp", () => {
  it("turns Sanity nulls into safe values", () => {
    const a = normalizeApp({
      _id: "x",
      fullName: null,
      jobTitle: null,
      tags: null,
      ratings: null,
      history: null,
      status: null,
      phone: null,
    });
    expect(a).toMatchObject({
      fullName: "Unnamed applicant",
      jobTitle: "Unknown role",
      tags: [],
      ratings: [],
      history: [],
      status: "new",
      archived: false,
    });
    expect("phone" in a).toBe(false);
    expect(averageRating(null)).toBeNull();
  });
});
