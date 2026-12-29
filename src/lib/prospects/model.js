// The WEFIK Lead Sheet, as the portal understands it. Pure functions only:
// reading rows by their header names, the sheet's own dropdown lists, and
// which changes a person may make. The Google Sheet stays the source of truth.

export const SHEET_ID_DEFAULT = "1nhSMadQiLeFcF33rryotD3E7n0yMhSYg2kTj3zU0rmk";
export const LEADS_TAB = "Leads";
export const OUTREACH_TAB = "Outreach Log";
export const DNC_TAB = "Do Not Contact";
export const CONFIG_RANGE = "Config!G3:M103";
export const LEADS_RANGE = "Leads!A1:BE2000";
export const OUTREACH_RANGE = "'Outreach Log'!A1:J2000";
export const DNC_RANGE = "'Do Not Contact'!A1:F2000";

// Leads: row 1 holds group names, row 2 the column headers, data from row 3.
const HEADER_ROW = 1;
const FIRST_DATA_ROW = 3;

// Config columns G..M, named by their header in row 3.
const CONFIG_LISTS = {
  agents: "Agents (team names)",
  channels: "Channels",
  outcomes: "Outcomes",
  leadStatus: "Lead Status (fixed)",
  humanReview: "Human Review (fixed)",
  dnd: "DND Checked (fixed)",
};

/** Dropdown lists from Config!G3:M103. */
export function parseConfig(values = []) {
  const [head = [], ...rows] = values;
  const lists = {};
  for (const [key, title] of Object.entries(CONFIG_LISTS)) {
    const col = head.indexOf(title);
    lists[key] =
      col < 0 ? [] : rows.map((r) => (r[col] ?? "").trim()).filter(Boolean);
  }
  return lists;
}

/** Column letter for a zero-based index (0 -> A, 26 -> AA). */
export function columnLetter(index) {
  let s = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26))
    s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}

const isSample = (r) =>
  /^SAMPLE-/i.test(r["Lead ID"] ?? "") ||
  /^\[SAMPLE\]/.test(r["Business Name"] ?? "");

/**
 * Leads!A1:BE as objects keyed by header, with the sheet row number, the
 * column group of each header, and flags for demo rows and rows whose values
 * are not in the columns their headers say.
 */
export function parseLeads(values = []) {
  const groupsRow = values[0] ?? [];
  const headers = values[HEADER_ROW] ?? [];
  const groups = {};
  let current = "";
  headers.forEach((h, i) => {
    if (groupsRow[i]) current = groupsRow[i];
    if (h) groups[h] = current;
  });
  const leads = [];
  values.slice(FIRST_DATA_ROW - 1).forEach((cells, i) => {
    if (!cells?.some((c) => String(c ?? "").trim())) return;
    const lead = { _row: FIRST_DATA_ROW + i };
    headers.forEach((h, c) => {
      if (h) lead[h] = String(cells[c] ?? "").trim();
    });
    lead._sample = isSample(lead);
    // A row with a value in Lead ID but no Business Name was pasted in a
    // different layout; it is listed for fixing, never guessed.
    lead._malformed =
      !lead._sample && Boolean(lead["Lead ID"]) && !lead["Business Name"];
    leads.push(lead);
  });
  return { headers, groups, leads };
}

// Columns people may change from the portal, with the list their value must
// come from (null: free text or a date).
export const EDITABLE = {
  "Human Review": "humanReview",
  "Lead Status": "leadStatus",
  "Assigned To": "agents",
  "DND Checked": "dnd",
  "Next Follow-up": null,
  Notes: null,
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
/** The sheet's date style: 10-Dec-2026. Accepts YYYY-MM-DD or a Date. */
export function sheetDate(value) {
  const d = value instanceof Date ? value : new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  return `${String(d.getUTCDate()).padStart(2, "0")}-${MONTHS[d.getUTCMonth()]}-${d.getUTCFullYear()}`;
}

/**
 * Checks a requested change against the sheet's lists.
 * changes: { [header]: value }. Returns { updates } (header -> cell value,
 * including Reviewed By/Date when the review changes) or { error }.
 */
export function validateChanges(
  changes,
  lists,
  { by, today = new Date() } = {}
) {
  const updates = {};
  for (const [field, raw] of Object.entries(changes ?? {})) {
    if (!(field in EDITABLE))
      return { error: `"${field}" can't be changed from the portal.` };
    const value = typeof raw === "string" ? raw.trim() : "";
    const list = EDITABLE[field];
    if (list) {
      if (value && !lists[list]?.includes(value))
        return { error: `"${value}" isn't an allowed ${field}.` };
      updates[field] = value;
    } else if (field === "Next Follow-up") {
      if (!value) updates[field] = "";
      else {
        const d = sheetDate(value);
        if (!d) return { error: "Pick a valid follow-up date." };
        updates[field] = d;
      }
    } else {
      if (value.length > 2000)
        return { error: "Keep notes under 2,000 characters." };
      // A leading = + - @ would make the sheet treat the text as a formula.
      updates[field] = /^[=+\-@]/.test(value) ? `'${value}` : value;
    }
  }
  if (!Object.keys(updates).length) return { error: "Nothing to change." };
  if ("Human Review" in updates) {
    updates["Reviewed By"] = by ?? "";
    updates["Reviewed Date"] = sheetDate(today);
  }
  return { updates };
}

/** A1 ranges and values for writing `updates` into one Leads row. */
export function cellWrites(headers, row, updates) {
  return Object.entries(updates).map(([field, value]) => {
    const col = headers.indexOf(field);
    if (col < 0)
      throw new Error(`Column "${field}" is missing from the Leads tab.`);
    return {
      range: `${LEADS_TAB}!${columnLetter(col)}${row}`,
      values: [[value]],
    };
  });
}

/** One Outreach Log row, in the tab's column order. */
export function outreachRow(entry, lists, { by, lead, now = new Date() }) {
  const channel = (entry.channel ?? "").trim();
  const outcome = (entry.outcome ?? "").trim();
  const agent = (entry.agent ?? "").trim();
  if (!lists.channels.includes(channel)) return { error: "Pick a channel." };
  if (!lists.outcomes.includes(outcome)) return { error: "Pick an outcome." };
  if (agent && !lists.agents.includes(agent))
    return { error: "Pick an agent from the list." };
  const notes = String(entry.notes ?? "").trim();
  if (notes.length > 2000)
    return { error: "Keep notes under 2,000 characters." };
  const next = entry.nextFollowUp ? sheetDate(entry.nextFollowUp) : "";
  if (entry.nextFollowUp && !next)
    return { error: "Pick a valid follow-up date." };
  const safe = (v) => (/^[=+\-@]/.test(v) ? `'${v}` : v);
  return {
    row: [
      sheetDate(now),
      lead["Lead ID"],
      lead["Business Name"],
      channel,
      agent,
      outcome,
      safe(notes),
      next,
      now.toISOString().slice(0, 10),
      by,
    ],
  };
}

/** Simple counts for the summary cards. */
export function summarise(leads) {
  const real = leads.filter((l) => !l._sample && !l._malformed);
  const today = new Date().toISOString().slice(0, 10);
  const due = (l) => {
    const d = l["Next Follow-up"] && new Date(`${l["Next Follow-up"]} UTC`);
    return (
      d && !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) <= today
    );
  };
  const by = (k) =>
    real.reduce(
      (m, l) => ((m[l[k] || "—"] = (m[l[k] || "—"] ?? 0) + 1), m),
      {}
    );
  return {
    total: real.length,
    needsReview: real.filter(
      (l) => !l["Human Review"] || l["Human Review"] === "Pending"
    ).length,
    followUpsDue: real.filter(due).length,
    malformed: leads.filter((l) => l._malformed).length,
    byStatus: by("Lead Status"),
    byCategory: by("Category"),
    byCity: by("City"),
  };
}

export const DNC_OUTCOME = "Asked not to contact";
export const DNC_STATUS = "Do Not Contact";

/** A Do Not Contact row for a lead: Phone, Email, Domain, Reason, Date Added, Added By. */
export function dncRow(lead, { reason, by, now = new Date() }) {
  let domain = "";
  try {
    if (lead["Website URL"])
      domain = new URL(lead["Website URL"]).hostname.replace(/^www\./, "");
  } catch {
    domain = "";
  }
  const text =
    String(reason ?? "")
      .trim()
      .slice(0, 300) || "Asked not to be contacted";
  return [
    lead.Phone ?? "",
    lead.Email ?? "",
    domain,
    /^[=+\-@]/.test(text) ? `'${text}` : text,
    sheetDate(now),
    by,
  ];
}

/** Outreach Log rows as objects, newest first. */
export function parseOutreach(values = []) {
  const [head = [], ...rows] = values;
  return rows
    .filter((r) => r.some((c) => String(c ?? "").trim()))
    .map((r) =>
      Object.fromEntries(head.map((h, i) => [h, String(r[i] ?? "").trim()]))
    )
    .filter((r) => !/^SAMPLE-/i.test(r["Lead ID"] ?? ""))
    .reverse();
}
