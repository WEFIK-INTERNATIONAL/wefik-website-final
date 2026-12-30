import "server-only";
import { createSign } from "node:crypto";
import { SHEET_ID_DEFAULT } from "./model";

// Google Sheets API with a service account (server only). The service
// account's email must be shared on the sheet as an Editor.
//   GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_SERVICE_ACCOUNT_KEY (the JSON key's
//   private_key; "\n" escapes are fine), LEAD_SHEET_ID (optional).

const env = (k) => process.env[k]?.trim() || "";
const API = "https://sheets.googleapis.com/v4/spreadsheets";
const SCOPE = "https://www.googleapis.com/auth/spreadsheets";

export const sheetId = () => env("LEAD_SHEET_ID") || SHEET_ID_DEFAULT;
/**
 * The service account's email and private key. Accepts the key on its own
 * (with real or "\\n" line breaks, with or without surrounding quotes) or
 * the whole downloaded JSON file pasted into GOOGLE_SERVICE_ACCOUNT_KEY, in
 * which case the email is read from it too.
 */
export function credentials() {
  let raw = env("GOOGLE_SERVICE_ACCOUNT_KEY");
  let email = env("GOOGLE_SERVICE_ACCOUNT_EMAIL");
  if (raw.startsWith("{")) {
    try {
      const json = JSON.parse(raw);
      raw = json.private_key ?? "";
      // The file's own robot email wins over a mistyped email setting.
      email = json.client_email || email;
    } catch {
      raw = "";
    }
  }
  const key = raw
    .replace(/^["']|["']$/g, "")
    .replace(/\\n/g, "\n")
    .trim();
  return { email: email.replace(/^["']|["']$/g, "").trim(), key };
}

export const isSheetConfigured = () => {
  const c = credentials();
  return Boolean(c.email && c.key.includes("PRIVATE KEY"));
};

/** The robot account's email, for sharing the sheet with (not a secret). */
export const serviceAccountEmail = () => credentials().email;

const b64url = (v) => Buffer.from(v).toString("base64url");

let cached = { token: "", exp: 0 };
async function accessToken() {
  if (cached.token && cached.exp - 60 > Date.now() / 1000) return cached.token;
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(
    JSON.stringify({
      iss: credentials().email,
      scope: SCOPE,
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    })
  );
  const { key } = credentials();
  const signature = createSign("RSA-SHA256")
    .update(`${head}.${claims}`)
    .sign(key, "base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${head}.${claims}.${signature}`,
    }),
    signal: AbortSignal.timeout(10000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token)
    throw new Error(
      `Google sign-in failed: ${data.error_description || data.error || res.status}`
    );
  cached = { token: data.access_token, exp: now + (data.expires_in ?? 3600) };
  return cached.token;
}

async function call(path, init = {}) {
  const res = await fetch(`${API}/${sheetId()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${await accessToken()}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new Error(
      `Google Sheets ${res.status}: ${data.error?.message ?? "request failed"}`
    );
  return data;
}

/** Several ranges at once; returns arrays of rows in the same order. */
export async function readRanges(ranges) {
  const qs = new URLSearchParams({ valueRenderOption: "FORMATTED_VALUE" });
  for (const r of ranges) qs.append("ranges", r);
  const data = await call(`/values:batchGet?${qs}`);
  return (data.valueRanges ?? []).map((v) => v.values ?? []);
}

/** Writes cells, entered as if typed by a person (dates and booleans parse). */
export function writeCells(data) {
  return call("/values:batchUpdate", {
    method: "POST",
    body: JSON.stringify({ valueInputOption: "USER_ENTERED", data }),
  });
}

/** Adds a row after the last row of a table. */
export function appendRow(range, row) {
  const qs = new URLSearchParams({
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
  });
  return call(`/values/${encodeURIComponent(range)}:append?${qs}`, {
    method: "POST",
    body: JSON.stringify({ values: [row] }),
  });
}
