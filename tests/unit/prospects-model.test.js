import { describe, it, expect } from "vitest";
import {
  parseConfig,
  parseLeads,
  validateChanges,
  cellWrites,
  outreachRow,
  columnLetter,
  sheetDate,
  summarise,
} from "@/lib/prospects/model";

const HEAD = [
  "Lead ID",
  "Business Name",
  "Category",
  "City",
  "State",
  "PIN",
  "Address",
  "Phone",
  "Phone Status",
  "Phone Type",
  "Email",
  "Email Status",
  "Email Type",
  "Email Source URL",
  "Owner Name",
  "Owner Name Status",
  "Website URL",
  "Website Status",
  "Google Maps Link",
  "Facebook",
  "Instagram",
  "Rating",
  "Reviews",
  "Lead Type",
  "Issues Found",
  "Issue Evidence",
  "Recommended Service",
  "Score",
  "Score Bar",
  "Confidence",
  "Sources (URLs)",
  "Source Count",
  "Date Found",
  "Last Verified",
  "Auto-Verification Status",
  "Evidence (exact snippets)",
  "Stale",
  "Human Review",
  "Reviewed By",
  "Reviewed Date",
  "Lead Status",
  "Assigned To",
  "Last Contact",
  "Attempts",
  "Next Follow-up",
  "Notes",
  "DND Checked",
  "Ready To Call",
];
const GROUPS = ["Business", "", "", "", "", "", "", "Contacts"];
const row = (o) => HEAD.map((h) => o[h] ?? "");
const CONFIG = [
  [
    "Agents (team names)",
    "Channels",
    "Outcomes",
    "Lead Status (fixed)",
    "Human Review (fixed)",
    "Review choices (fixed)",
    "DND Checked (fixed)",
  ],
  ["Agent 1", "Call", "No answer", "New", "Pending", "Approve", "Not checked"],
  [
    "Agent 2",
    "WhatsApp",
    "Spoke - interested",
    "Contacted",
    "Approved",
    "Reject",
    "Clear",
  ],
  [
    "",
    "Email",
    "Asked not to contact",
    "Won",
    "Rejected",
    "Need more info",
    "On DND",
  ],
];
const lists = parseConfig(CONFIG);

describe("Lead Sheet model", () => {
  it("reads the dropdown lists from Config", () => {
    expect(lists.agents).toEqual(["Agent 1", "Agent 2"]);
    expect(lists.leadStatus).toEqual(["New", "Contacted", "Won"]);
    expect(lists.dnd).toEqual(["Not checked", "Clear", "On DND"]);
  });

  it("reads leads by header, with row numbers, groups and flags", () => {
    const { leads, groups } = parseLeads([
      GROUPS,
      HEAD,
      row({ "Lead ID": "SAMPLE-01", "Business Name": "[SAMPLE] Demo" }),
      row({
        "Lead ID": "L-100",
        "Business Name": "Das Brothers",
        City: "Kolkata",
      }),
      [],
      row({
        "Lead ID": "Denim Park",
        "Business Name": "",
        Category: "Billing",
      }),
    ]);
    expect(leads.map((l) => [l._row, l._sample, l._malformed])).toEqual([
      [3, true, false],
      [4, false, false],
      [6, false, true],
    ]);
    expect(leads[1].City).toBe("Kolkata");
    expect(groups.Phone).toBe("Contacts");
  });

  it("accepts only the sheet's own values, and stamps reviews", () => {
    const r = validateChanges(
      { "Human Review": "Approved", "Lead Status": "Contacted" },
      lists,
      { by: "Asha", today: new Date("2027-01-05T10:00:00Z") }
    );
    expect(r.updates).toEqual({
      "Human Review": "Approved",
      "Lead Status": "Contacted",
      "Reviewed By": "Asha",
      "Reviewed Date": "05-Jan-2027",
    });
    expect(validateChanges({ "Lead Status": "Maybe" }, lists).error).toMatch(
      /allowed/
    );
    expect(validateChanges({ Score: "99" }, lists).error).toMatch(
      /can't be changed/
    );
    expect(validateChanges({ "Reviewed By": "me" }, lists).error).toMatch(
      /can't be changed/
    );
    expect(validateChanges({}, lists).error).toBeTruthy();
  });

  it("formats dates and stops notes being read as formulas", () => {
    expect(
      validateChanges({ "Next Follow-up": "2027-01-09" }, lists).updates[
        "Next Follow-up"
      ]
    ).toBe("09-Jan-2027");
    expect(
      validateChanges({ "Next Follow-up": "nope" }, lists).error
    ).toBeTruthy();
    expect(
      validateChanges({ Notes: "=IMPORTXML(1)" }, lists).updates.Notes
    ).toBe("'=IMPORTXML(1)");
    expect(
      validateChanges({ Notes: "x".repeat(2001) }, lists).error
    ).toBeTruthy();
  });

  it("writes only the named cells of the right row", () => {
    expect(columnLetter(0)).toBe("A");
    expect(columnLetter(26)).toBe("AA");
    expect(columnLetter(56)).toBe("BE");
    const w = cellWrites(HEAD, 7, { "Lead Status": "Won", Notes: "ok" });
    expect(w).toEqual([
      { range: "Leads!AO7", values: [["Won"]] },
      { range: "Leads!AT7", values: [["ok"]] },
    ]);
  });

  it("builds outreach rows from allowed values only", () => {
    const lead = { "Lead ID": "L-1", "Business Name": "Das Brothers" };
    const now = new Date("2027-01-05T10:00:00Z");
    expect(
      outreachRow(
        {
          channel: "Call",
          outcome: "No answer",
          agent: "Agent 1",
          notes: "rang",
        },
        lists,
        { by: "Asha", lead, now }
      ).row
    ).toEqual([
      "05-Jan-2027",
      "L-1",
      "Das Brothers",
      "Call",
      "Agent 1",
      "No answer",
      "rang",
      "",
      "2027-01-05",
      "Asha",
    ]);
    expect(
      outreachRow({ channel: "Fax", outcome: "No answer" }, lists, {
        by: "A",
        lead,
        now,
      }).error
    ).toBeTruthy();
    expect(
      outreachRow({ channel: "Call", outcome: "Nope" }, lists, {
        by: "A",
        lead,
        now,
      }).error
    ).toBeTruthy();
  });

  it("summarises real leads only", () => {
    const { leads } = parseLeads([
      GROUPS,
      HEAD,
      row({ "Lead ID": "SAMPLE-01", "Business Name": "[SAMPLE] x" }),
      row({
        "Lead ID": "L-1",
        "Business Name": "A",
        "Lead Status": "New",
        "Next Follow-up": "01-Jan-2020",
      }),
      row({
        "Lead ID": "L-2",
        "Business Name": "B",
        "Human Review": "Approved",
        "Lead Status": "Won",
      }),
      row({ "Lead ID": "Oops", "Business Name": "" }),
    ]);
    const s = summarise(leads);
    expect(s).toMatchObject({
      total: 2,
      needsReview: 1,
      followUpsDue: 1,
      malformed: 1,
    });
    expect(s.byStatus).toEqual({ New: 1, Won: 1 });
  });

  it("uses the sheet's date style", () => {
    expect(sheetDate("2026-12-10")).toBe("10-Dec-2026");
  });
});

import { dncRow, parseOutreach } from "@/lib/prospects/model";
describe("Do Not Contact and outreach log", () => {
  it("builds a DNC row with the website's domain", () => {
    const lead = {
      Phone: "+91 1",
      Email: "a@b.in",
      "Website URL": "https://www.shop.in/x",
    };
    expect(
      dncRow(lead, {
        reason: "",
        by: "Asha",
        now: new Date("2027-01-05T00:00:00Z"),
      })
    ).toEqual([
      "+91 1",
      "a@b.in",
      "shop.in",
      "Asked not to be contacted",
      "05-Jan-2027",
      "Asha",
    ]);
  });
  it("lists real outreach rows newest first", () => {
    const rows = parseOutreach([
      ["Date", "Lead ID"],
      ["1", "SAMPLE-01"],
      ["2", "L-1"],
      ["3", "L-2"],
    ]);
    expect(rows.map((r) => r["Lead ID"])).toEqual(["L-2", "L-1"]);
  });
});
