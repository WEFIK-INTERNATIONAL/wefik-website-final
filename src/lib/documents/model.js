// The WEFIK document register: rules shared by the portal and the public
// verify page. Pure functions; the database (issue_document) hands out serials.

import { ROLES } from "@/lib/auth/rbac";

export const CATEGORIES = {
  people: "People",
  sales: "Sales",
  other: "Other",
};
export const STATUSES = {
  valid: "Valid",
  cancelled: "Cancelled",
  review: "Needs review",
};

// No 0, O, 1, I or L, so a printed code can't be misread.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 6;

/** The form used to compare numbers: capitals and digits only. */
export const lookupKey = (v) =>
  String(v ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

/** A fresh random security code. `random` gives n random bytes. */
export function newCode(
  random = (n) => crypto.getRandomValues(new Uint8Array(n))
) {
  let code = "";
  // Bytes past the last full set of letters are skipped, so all are equally likely.
  const limit = 256 - (256 % ALPHABET.length);
  while (code.length < CODE_LENGTH) {
    for (const b of random(16)) {
      if (b < limit && code.length < CODE_LENGTH)
        code += ALPHABET[b % ALPHABET.length];
    }
  }
  return code;
}

export const formatCode = (code) =>
  code ? `${code.slice(0, 3)}-${code.slice(3)}` : "";

export const codeMatches = (saved, typed) =>
  Boolean(saved) && lookupKey(typed) === saved;

/** "Aryan Kumar" -> "A. K." for old documents, which have no code. */
export const initials = (name) =>
  String(name ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 4)
    .map((w) => `${[...w][0].toUpperCase()}.`)
    .join(" ");

export const verifyUrl = (domain, number, code) =>
  `${domain}/verify?n=${encodeURIComponent(number)}${code ? `&c=${code}` : ""}`;

/**
 * Which kinds of document a person may see and issue. Admins: all. HR: people
 * documents. A personal grant opens every kind.
 */
export function categoriesFor(role, granted = false) {
  if ([ROLES.SUPER_ADMIN, ROLES.ADMIN].includes(role) || granted)
    return Object.keys(CATEGORIES);
  return role === ROLES.HR ? ["people"] : [];
}
export const canImport = (role) =>
  [ROLES.SUPER_ADMIN, ROLES.ADMIN].includes(role);

/**
 * What a stranger may see on the public page. `doc` is the saved row with its
 * type's name, or null. Never returns amounts, contact details or staff notes.
 */
export function publicView(doc, typedCode = "") {
  if (!doc) return { result: "unknown" };
  const base = {
    number: doc.number,
    type: doc.type_name,
    year: Number(String(doc.issued_on).slice(0, 4)),
  };
  if (doc.status === "review") return { result: "review", ...base };
  if (!doc.code) {
    return {
      result: doc.status === "cancelled" ? "cancelled" : "old",
      ...base,
      holder: initials(doc.holder_name),
    };
  }
  if (!lookupKey(typedCode)) return { result: "need_code", ...base };
  if (!codeMatches(doc.code, typedCode))
    return { result: "wrong_code", ...base };
  return {
    result: doc.status === "cancelled" ? "cancelled" : "genuine",
    ...base,
    holder: doc.holder_name,
    title: doc.title,
    issued_on: doc.issued_on,
  };
}

const DAY = 86400000;
const text = (v) =>
  typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";

/** A real calendar date written YYYY-MM-DD. */
export function isDate(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v ?? "")) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

/** Checks a new document; returns { doc } or { error }. */
export function validateIssue(body, types, allowed, now = new Date()) {
  const type = types.find((t) => t.code === body?.type && t.is_active);
  if (!type || !allowed.includes(type.category))
    return { error: "Choose a document type." };
  const holder = text(body.holder);
  const title = text(body.title);
  const note = text(body.note);
  if (holder.length < 2 || holder.length > 160)
    return { error: "Enter the person's or client's full name." };
  if (title.length < 2 || title.length > 200)
    return {
      error: "Say what the document is for, such as the role or project.",
    };
  if (note.length > 500)
    return { error: "Keep the note under 500 characters." };
  if (!isDate(body.issuedOn))
    return { error: "Enter the date on the document." };
  const days = (Date.parse(body.issuedOn) - now.getTime()) / DAY;
  if (days > 31 || days < -366)
    return {
      error: "The date must be within the last year or the next month.",
    };
  if (!/^[0-9a-f-]{36}$/i.test(body.requestKey ?? ""))
    return { error: "Refresh the page and try again." };
  return {
    doc: {
      type: type.code,
      holder,
      title,
      note: note || null,
      issuedOn: body.issuedOn,
      requestKey: body.requestKey,
    },
  };
}

export function validateType(body) {
  const code = text(body?.code).toUpperCase();
  const name = text(body?.name);
  if (!/^[A-Z]{3}$/.test(code))
    return { error: "The short code must be three letters, such as LOR." };
  // The HR system gives these numbers itself: employees and equipment.
  if (["EMP", "AST"].includes(code))
    return { error: `${code} is used by the HR system. Choose other letters.` };
  if (name.length < 3 || name.length > 60)
    return { error: "Give the document type a name." };
  if (!Object.hasOwn(CATEGORIES, body.category ?? ""))
    return { error: "Choose who the document type is for." };
  return {
    type: {
      code,
      name,
      category: body.category,
      financial_year: body.financialYear === true,
    },
  };
}

/** Splits pasted spreadsheet rows (tabs) or CSV into cells. */
function cells(line) {
  if (line.includes("\t")) return line.split("\t").map(text);
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted && c === '"' && line[i + 1] === '"') ((cur += '"'), i++);
    else if (c === '"') quoted = !quoted;
    else if (c === "," && !quoted) (out.push(text(cur)), (cur = ""));
    else cur += c;
  }
  return [...out, text(cur)];
}

/**
 * Old documents pasted from a sheet: number, name, title, type code, date.
 * The same number given to different people becomes one row to review.
 */
export function parseImport(input, types) {
  const rows = new Map();
  const errors = [];
  const lines = String(input ?? "").split(/\r?\n/);
  lines.forEach((line, i) => {
    if (!line.trim() || /^"?number"?[\t,]/i.test(line)) return;
    const [number, holder, title, typeCode, date] = cells(line);
    const say = (m) => errors.push(`Line ${i + 1}: ${m}`);
    const type = types.find((t) => t.code === typeCode?.toUpperCase());
    const key = lookupKey(number);
    if (key.length < 5 || number.length > 60)
      return say("the number is missing or too short.");
    if (/^WFK[A-Z]{3}\d{7}$/.test(key))
      return say(
        "that number uses the new style. Create it instead of importing it."
      );
    if (!holder || holder.length > 160) return say("the name is missing.");
    if (!type) return say(`"${typeCode ?? ""}" is not a document type code.`);
    if (!isDate(date)) return say("write the date as YYYY-MM-DD.");
    const seen = rows.get(key);
    if (!seen) {
      rows.set(key, {
        number: number.toUpperCase(),
        lookup: key,
        holder_name: holder,
        title: title || type.name,
        type_code: type.code,
        issued_on: date,
        status: "valid",
        note: null,
      });
    } else if (seen.holder_name.toLowerCase() !== holder.toLowerCase()) {
      seen.note =
        `${seen.note ?? `Number given to more than one person: ${seen.holder_name} (${seen.title})`}; ${holder} (${title || type.name})`.slice(
          0,
          500
        );
      seen.status = "review";
    }
  });
  if (rows.size > 1000)
    errors.push("Import at most 1,000 documents at a time.");
  return { rows: [...rows.values()], errors };
}
