// Activity rows as CSV. Only the columns present at the row's access level
// are filled; cells are quoted, and ones a spreadsheet would treat as a
// formula are prefixed so opening the file can't run anything.
export const CSV_COLUMNS = [
  ["occurred_at", "When (UTC)"],
  ["actor_name", "Who"],
  ["actor_email", "Email"],
  ["actor_role", "Role"],
  ["category", "Area"],
  ["action", "Action"],
  ["summary", "What happened"],
  ["target_type", "Target type"],
  ["target_label", "Target"],
  ["reason", "Why"],
  ["reason_source", "Reason given by"],
  ["outcome", "Outcome"],
  ["ip_address", "IP address"],
  ["user_agent", "Device"],
  ["details", "Details"],
  ["hash", "Record seal"],
  ["_level", "Detail level"],
];

const cell = (v) => {
  let s =
    v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

/** Any table as CSV text, with the same protection for every cell. */
export function csv(head, rows) {
  // BOM so Excel reads UTF-8 names correctly.
  return (
    "\uFEFF" +
    [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") +
    "\r\n"
  );
}

export function toCsv(rows) {
  return csv(
    CSV_COLUMNS.map(([, h]) => h),
    rows.map((r) => CSV_COLUMNS.map(([k]) => r[k]))
  );
}
