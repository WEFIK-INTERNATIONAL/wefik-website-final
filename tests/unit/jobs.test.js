import { describe, it, expect } from "vitest";
import { EMPLOYMENT_TYPES, jobDescriptionHtml } from "@/lib/jobs";

describe("JobPosting helpers", () => {
  it("maps every CMS job type to a Google for Jobs value", () => {
    expect(EMPLOYMENT_TYPES).toEqual({
      "Full-time": "FULL_TIME",
      "Part-time": "PART_TIME",
      Contract: "CONTRACTOR",
      Internship: "INTERN",
    });
  });

  it("builds the description with responsibilities and requirements", () => {
    const html = jobDescriptionHtml({
      title: "Designer",
      description: "Design <great> things & more",
      responsibilities: ["Wireframes"],
      requirements: ["Figma"],
    });
    expect(html).toBe(
      "<p>Design &lt;great&gt; things &amp; more</p>" +
        "<h3>Responsibilities</h3><ul><li>Wireframes</li></ul>" +
        "<h3>Requirements</h3><ul><li>Figma</li></ul>"
    );
  });

  it("falls back to a short line when there is no description", () => {
    expect(jobDescriptionHtml({ title: "Intern" })).toBe(
      "<p>Join WEFIK as an Intern.</p>"
    );
  });
});
