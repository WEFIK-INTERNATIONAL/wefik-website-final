const jobSchema = {
  name: "jobOpening",
  title: "Job Opening",
  type: "document",
  fields: [
    { name: "title", title: "Job Title", type: "string" },
    { name: "slug", title: "Slug", type: "slug", options: { source: "title" } },
    {
      name: "type",
      title: "Job Type",
      type: "string",
      options: {
        list: ["Full-time", "Part-time", "Contract", "Internship"],
        layout: "radio",
      },
    },
    {
      name: "location",
      title: "Location",
      type: "string",
      options: {
        list: ["Remote", "On-site", "Hybrid"],
        layout: "radio",
      },
    },
    { name: "description", title: "Description", type: "text" },
    {
      name: "responsibilities",
      title: "Responsibilities",
      type: "array",
      of: [{ type: "string" }],
    },
    {
      name: "requirements",
      title: "Requirements",
      type: "array",
      of: [{ type: "string" }],
    },
    {
      name: "linkedinUrl",
      title: "LinkedIn job post",
      type: "url",
      description:
        'The same vacancy on LinkedIn. Shown as "Apply on LinkedIn" next to the website form.',
    },
    {
      name: "applyUrl",
      title: "Other apply link (optional)",
      type: "url",
      description: "Another job board, if the role is also posted there.",
    },
    { name: "postedAt", title: "Posted At", type: "datetime" },
    {
      name: "closesAt",
      title: "Closes on (optional)",
      type: "date",
      description:
        "After this date the role is hidden and stops taking applications.",
    },
    {
      name: "isOpen",
      title: "Is Open",
      type: "boolean",
      initialValue: true,
    },
  ],
  preview: {
    select: { title: "title", type: "type", isOpen: "isOpen" },
    prepare: ({ title, type, isOpen }) => ({
      title,
      subtitle: `${type ?? ""}${isOpen === false ? " · closed" : ""}`,
    }),
  },
};

export default jobSchema;
