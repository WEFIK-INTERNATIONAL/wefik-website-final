// Security reports sent through wefik.in/security. Stored under the private
// "security-reports." ID prefix, so they are never readable without a token.

const STATUS = [
  { title: "New", value: "new" },
  { title: "Triaging", value: "triaging" },
  { title: "Confirmed", value: "confirmed" },
  { title: "Fixing", value: "fixing" },
  { title: "Resolved", value: "resolved" },
  { title: "Not applicable", value: "not_applicable" },
  { title: "Duplicate", value: "duplicate" },
];

const ro = (name, title, type = "string", extra = {}) => ({
  name,
  title,
  type,
  readOnly: true,
  ...extra,
});

const securityReport = {
  name: "securityReport",
  title: "Security Report",
  type: "document",
  fields: [
    ro("reference", "Reference"),
    {
      name: "status",
      title: "Status",
      type: "string",
      options: { list: STATUS, layout: "dropdown" },
      initialValue: "new",
    },
    { name: "internalNotes", title: "Internal notes", type: "text", rows: 4 },
    ro("title", "Title"),
    ro("assetLabel", "Affected product"),
    ro("assetUrl", "Affected URL / asset"),
    ro("vulnType", "Vulnerability type"),
    ro("severity", "Reporter's severity"),
    ro("cvss", "CVSS"),
    ro("description", "Description", "text"),
    ro("steps", "Steps to reproduce", "text"),
    ro("impact", "Impact", "text"),
    ro("pocUrl", "Proof-of-concept link"),
    ro("fix", "Suggested fix", "text"),
    ro("disclosure", "Disclosure status"),
    ro("evidence", "Evidence file", "object", {
      fields: [
        { name: "fileName", title: "File name", type: "string" },
        { name: "format", title: "Format", type: "string" },
        { name: "bytes", title: "Size (bytes)", type: "number" },
        { name: "publicId", title: "Storage ID", type: "string" },
      ],
    }),
    ro("name", "Reporter name"),
    ro("email", "Reporter email"),
    ro("credit", "Credit as"),
    ro("profileUrl", "Reporter profile"),
    ro("submittedAt", "Submitted", "datetime"),
  ],
  orderings: [
    {
      title: "Newest first",
      name: "submittedDesc",
      by: [{ field: "submittedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: { title: "title", ref: "reference", sev: "severity", st: "status" },
    prepare: ({ title, ref, sev, st }) => ({
      title: title || "Security report",
      subtitle: [ref, sev, st].filter(Boolean).join(" · "),
    }),
  },
};

export default securityReport;
