import { describe, it, expect } from "vitest";
import {
  lookupKey,
  newCode,
  formatCode,
  codeMatches,
  initials,
  publicView,
  validateIssue,
  validateType,
  parseImport,
  categoriesFor,
  isDate,
} from "@/lib/documents/model";

const types = [
  { code: "OFR", name: "Offer letter", category: "people", is_active: true },
  { code: "INV", name: "Invoice", category: "sales", is_active: true },
  { code: "OLD", name: "Retired type", category: "people", is_active: false },
];
const doc = {
  number: "WFK-OFR-26-00042",
  code: "K7M4QX",
  type_name: "Offer letter",
  holder_name: "Asha Roy",
  title: "Web Development Intern",
  issued_on: "2026-12-30",
  status: "valid",
  note: "private note",
};
const now = new Date("2026-12-30T10:00:00Z");
const good = {
  type: "OFR",
  holder: " Asha   Roy ",
  title: "Web Development Intern",
  issuedOn: "2026-12-30",
  requestKey: "3f1c2b4a-0000-4000-8000-000000000001",
};

describe("codes and numbers", () => {
  it("treats spacing, slashes and capitals as the same number", () => {
    expect(lookupKey(" wfk/cert/2025/01/c01 ")).toBe("WFKCERT202501C01");
    expect(lookupKey("WFK–OFR–26–00042")).toBe(lookupKey(doc.number));
  });
  it("makes six-character codes without confusing characters", () => {
    const codes = Array.from({ length: 500 }, () => newCode());
    expect(codes.every((c) => /^[A-HJKMNP-Z2-9]{6}$/.test(c))).toBe(true);
    expect(new Set(codes).size).toBeGreaterThan(498);
    expect(formatCode("K7M4QX")).toBe("K7M-4QX");
  });
  it("accepts a code however it is typed, and never an empty one", () => {
    expect(codeMatches("K7M4QX", "k7m-4qx ")).toBe(true);
    expect(codeMatches("K7M4QX", "")).toBe(false);
    expect(codeMatches(null, "")).toBe(false);
  });
});

describe("what the public can see", () => {
  it("shows full details only with the right code", () => {
    expect(publicView(doc, "K7M-4QX")).toEqual({
      result: "genuine",
      number: doc.number,
      type: "Offer letter",
      year: 2026,
      holder: "Asha Roy",
      title: "Web Development Intern",
      issued_on: "2026-12-30",
    });
  });
  it("never gives away the name without it", () => {
    for (const code of ["", "AAAAAA"]) {
      const seen = JSON.stringify(publicView(doc, code));
      expect(seen).not.toMatch(/Asha|Web Dev|private|K7M4QX/);
    }
    expect(publicView(doc, "").result).toBe("need_code");
    expect(publicView(doc, "AAAAAA").result).toBe("wrong_code");
  });
  it("says so when cancelled, unknown or under review", () => {
    expect(publicView({ ...doc, status: "cancelled" }, "K7M4QX").result).toBe(
      "cancelled"
    );
    expect(publicView(null).result).toBe("unknown");
    const review = publicView({ ...doc, code: null, status: "review" });
    expect(review.result).toBe("review");
    expect(review.holder).toBeUndefined();
  });
  it("shows only initials for old documents", () => {
    expect(publicView({ ...doc, code: null }).holder).toBe("A. R.");
    expect(initials("mitkumar mahendrakumar thakkar")).toBe("M. M. T.");
  });
});

describe("who can use what", () => {
  it("follows the role, and a personal grant opens everything", () => {
    expect(categoriesFor("admin")).toEqual(["people", "sales", "other"]);
    expect(categoriesFor("hr")).toEqual(["people"]);
    expect(categoriesFor("employee")).toEqual([]);
    expect(categoriesFor("employee", true)).toHaveLength(3);
  });
});

describe("creating a document", () => {
  it("cleans and accepts a good one", () => {
    expect(validateIssue(good, types, ["people"], now).doc.holder).toBe(
      "Asha Roy"
    );
  });
  it.each([
    ["a type the person may not use", { type: "INV" }],
    ["a retired type", { type: "OLD" }],
    ["no name", { holder: " " }],
    ["no title", { title: "" }],
    ["an impossible date", { issuedOn: "2026-02-30" }],
    ["a date far in the future", { issuedOn: "2027-06-01" }],
    ["no request key", { requestKey: undefined }],
  ])("refuses %s", (_, change) => {
    expect(
      validateIssue({ ...good, ...change }, types, ["people"], now).error
    ).toBeTruthy();
  });
  it("checks new types", () => {
    expect(
      validateType({
        code: "lor",
        name: "Letter of recommendation",
        category: "people",
      }).type.code
    ).toBe("LOR");
    expect(
      validateType({ code: "LO", name: "Letter", category: "people" }).error
    ).toBeTruthy();
  });
  it("knows real dates", () => {
    expect(isDate("2028-02-29")).toBe(true);
    expect(isDate("2026-02-29")).toBe(false);
  });
});

describe("importing old documents", () => {
  it("reads a pasted sheet and CSV", () => {
    const tab = parseImport(
      "Number\tName\tTitle\tType\tDate\nWFK230101006\tAsha Roy\tDesign\tOFR\t2023-11-14",
      types
    );
    expect(tab).toMatchObject({
      errors: [],
      rows: [{ number: "WFK230101006", status: "valid" }],
    });
    const csv = parseImport('WFK1/2,"Roy, Asha",,ofr,2023-11-14', types);
    expect(csv.rows[0]).toMatchObject({
      holder_name: "Roy, Asha",
      title: "Offer letter",
      type_code: "OFR",
    });
  });
  it("turns one number given to two people into a review", () => {
    const { rows } = parseImport(
      "WFK230101032,Aryan K,Video,OFR,2023-11-14\nwfk 230101032,Aman M,Video,OFR,2023-11-14",
      types
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].status).toBe("review");
    expect(rows[0].note).toMatch(/Aryan K.*Aman M/);
  });
  it("keeps old numbers out of the new series", () => {
    expect(
      parseImport("WFK-OFR-26-00001,Asha,Design,OFR,2023-11-14", types)
    ).toMatchObject({ rows: [], errors: [expect.stringMatching(/new style/)] });
  });
  it("explains bad lines", () => {
    const { errors } = parseImport(
      "WFK230101006,Asha,Design,XXX,2023-11-14\nWFK230101007,Asha,Design,OFR,14/11/23",
      types
    );
    expect(errors).toHaveLength(2);
    expect(errors[1]).toMatch(/^Line 2/);
  });
});
