// Job applications. The website stores them with private IDs
// ("applications.<id>"), which Sanity never returns to public requests even
// though the dataset is public. Resumes are private files on Cloudinary; the
// "Open resume" link goes through the staff portal, which checks the sign-in.

export const APPLICATION_STATUSES = [
  { title: "New", value: "new" },
  { title: "Shortlisted", value: "shortlisted" },
  { title: "Interviewing", value: "interviewing" },
  { title: "Offered", value: "offered" },
  { title: "Hired", value: "hired" },
  { title: "Rejected", value: "rejected" },
  { title: "Withdrawn", value: "withdrawn" },
];

const jobApplication = {
  name: "jobApplication",
  title: "Job Applications",
  type: "document",
  fields: [
    {
      name: "job",
      title: "Job",
      type: "reference",
      to: [{ type: "jobOpening" }],
      weak: true,
      readOnly: true,
    },
    { name: "jobTitle", title: "Job Title", type: "string", readOnly: true },
    {
      name: "status",
      title: "Application Status",
      type: "string",
      options: { list: APPLICATION_STATUSES, layout: "radio" },
      initialValue: "new",
    },
    {
      name: "notes",
      title: "HR notes",
      type: "text",
      rows: 4,
      description: "Private. Seen only by staff in Sanity and the portal.",
    },
    {
      name: "rejectReason",
      title: "Rejection reason",
      type: "string",
      hidden: ({ document }) => document?.status !== "rejected",
    },
    {
      name: "rejectNote",
      title: "Rejection note (private)",
      type: "text",
      rows: 2,
      hidden: ({ document }) => document?.status !== "rejected",
    },
    {
      name: "archived",
      title: "Archived",
      type: "boolean",
      initialValue: false,
    },
    {
      name: "archivedAt",
      title: "Archived at",
      type: "datetime",
      readOnly: true,
    },
    {
      name: "tags",
      title: "Tags",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
    },
    {
      name: "ratings",
      title: "Ratings",
      type: "array",
      readOnly: true,
      of: [
        {
          type: "object",
          fields: [
            { name: "byId", type: "string" },
            { name: "by", type: "string" },
            { name: "score", type: "number" },
            { name: "at", type: "datetime" },
          ],
        },
      ],
    },
    {
      name: "fullName",
      title: "Full Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "email",
      title: "Email",
      type: "string",
      validation: (Rule) => Rule.required().email(),
    },
    { name: "phone", title: "Phone Number", type: "string" },
    { name: "portfolioUrl", title: "Portfolio / LinkedIn URL", type: "url" },
    {
      name: "resumeLink",
      title: "Open resume",
      type: "url",
      readOnly: true,
      description: "Opens through the staff portal (sign-in required).",
    },
    {
      name: "resume",
      title: "Resume file",
      type: "object",
      readOnly: true,
      options: { collapsible: true, collapsed: true },
      fields: [
        { name: "fileName", title: "File name", type: "string" },
        { name: "format", title: "Format", type: "string" },
        { name: "bytes", title: "Stored size (bytes)", type: "number" },
        {
          name: "originalBytes",
          title: "Uploaded size (bytes)",
          type: "number",
        },
        { name: "publicId", title: "Storage ID", type: "string" },
      ],
    },
    {
      name: "resumeUrl",
      title: "Resume URL (link given by the applicant)",
      type: "url",
    },
    { name: "message", title: "Cover Letter / Message", type: "text" },
    { name: "source", title: "Applied via", type: "string", readOnly: true },
    {
      name: "ref",
      title: "Referral code",
      type: "string",
      readOnly: true,
      description: "The colleague who recommended us; see hr.wefik.in, Jobs.",
    },
    {
      name: "appliedAt",
      title: "Applied At",
      type: "datetime",
      readOnly: true,
    },
    {
      name: "history",
      title: "History",
      type: "array",
      readOnly: true,
      of: [
        {
          type: "object",
          fields: [
            { name: "at", type: "datetime" },
            { name: "by", type: "string" },
            { name: "change", type: "string" },
          ],
          preview: {
            select: { at: "at", by: "by", change: "change" },
            prepare: ({ at, by, change }) => ({
              title: change,
              subtitle: `${by ?? ""} · ${at ? new Date(at).toLocaleString("en-IN") : ""}`,
            }),
          },
        },
      ],
    },
  ],
  orderings: [
    {
      title: "Newest first",
      name: "appliedDesc",
      by: [{ field: "appliedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: { name: "fullName", job: "jobTitle", status: "status" },
    prepare: ({ name, job, status }) => ({
      title: name,
      subtitle: `${job ?? ""} · ${status ?? "new"}`,
    }),
  },
};

export default jobApplication;
