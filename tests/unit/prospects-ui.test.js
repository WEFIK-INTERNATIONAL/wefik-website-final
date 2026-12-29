import { describe, it, expect } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
globalThis.React = React; // the component relies on Next's automatic JSX runtime
const { default: ProspectsClient } =
  await import("@/app/(portal)/portal/prospects/ProspectsClient");
import { parseLeads, summarise } from "@/lib/prospects/model";

const HEAD = [
  "Lead ID",
  "Business Name",
  "Category",
  "City",
  "Lead Status",
  "Human Review",
  "Next Follow-up",
  "Phone",
];
const { leads, headers, groups } = parseLeads([
  ["Business", "", "", "", "Team"],
  HEAD,
  ["SAMPLE-01", "[SAMPLE] Demo", "Healthcare", "Pune", "New"],
  [
    "L-1",
    "Das Brothers",
    "Shops & Retail",
    "Kolkata",
    "New",
    "Pending",
    "",
    "+91 33 2479 4615",
  ],
  ["Denim Park", "", "Billing + Inventory"],
]);
const lists = {
  agents: ["Agent 1"],
  channels: ["Call"],
  outcomes: ["No answer"],
  leadStatus: ["New"],
  humanReview: ["Pending"],
  dnd: ["Clear"],
};
const render = (canEdit) =>
  renderToStaticMarkup(
    React.createElement(ProspectsClient, {
      leads,
      headers,
      groups,
      lists,
      outreach: [],
      summary: summarise(leads),
      dncCount: 0,
      canEdit,
    })
  );

describe("Prospects screen", () => {
  it("shows counts for real leads and flags rows that need fixing", () => {
    const html = render(false);
    expect(html).toContain("Needs review");
    expect(html).toContain("Needs layout fix");
    expect(html).toContain("1 rows in the Leads tab");
    expect(html).toContain("View only");
    expect(html).not.toContain("[SAMPLE]");
  });
  it("doesn't label editors as view only", () => {
    expect(render(true)).not.toContain("View only");
  });
});
