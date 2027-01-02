import "server-only";
import { getSetting, setSetting } from "./store";
import { alertTeam } from "./notify";

// Google Calendar over plain REST (no SDK). The account's refresh token is
// stored server-side in booking_settings after the one-time connect flow.
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API = "https://www.googleapis.com/calendar/v3";
export const GOOGLE_SCOPE = "https://www.googleapis.com/auth/calendar";
export const GOOGLE_ACCOUNT = (
  process.env.BOOKING_GOOGLE_ACCOUNT || "info.wefik@gmail.com"
).toLowerCase();

const env = (k) => process.env[k]?.trim() || "";
const hasApp = () =>
  Boolean(env("GOOGLE_CLIENT_ID") && env("GOOGLE_CLIENT_SECRET"));

let cached = null; // { token, exp }
export const _resetToken = () => (cached = null);

async function accessToken() {
  if (cached && cached.exp > Date.now() + 60000) return cached.token;
  const saved = await getSetting("google");
  if (!saved?.refresh_token || saved.broken || !hasApp())
    throw new Error("Google Calendar is not connected");
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: env("GOOGLE_CLIENT_ID"),
      client_secret: env("GOOGLE_CLIENT_SECRET"),
      refresh_token: saved.refresh_token,
      grant_type: "refresh_token",
    }),
    signal: AbortSignal.timeout(8000),
  });
  const data = await res.json();
  if (data.error === "invalid_grant") {
    // Google revoked or expired the connection: stop offering times and
    // tell the team, instead of failing quietly.
    await setSetting("google", {
      ...saved,
      broken: true,
      broken_at: new Date().toISOString(),
    });
    await alertTeam(
      "WEFIK booking: the Google Calendar connection has expired. Visitors see the contact form until you reconnect (docs/booking-setup.md, step 1.6)."
    ).catch(() => {});
    throw new Error("Google Calendar connection expired");
  }
  if (!res.ok || !data.access_token)
    throw new Error("Google token refresh failed");
  cached = {
    token: data.access_token,
    exp: Date.now() + (data.expires_in || 3600) * 1000,
  };
  return cached.token;
}

async function api(path, { method = "GET", body, query } = {}) {
  const url = new URL(API + path);
  for (const [k, v] of Object.entries(query || {})) url.searchParams.set(k, v);
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${await accessToken()}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10000),
  });
  if (
    method === "DELETE" &&
    (res.status === 204 || res.status === 410 || res.status === 404)
  )
    return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new Error(`Google Calendar ${method} ${path}: HTTP ${res.status}`);
  return data;
}

/** { connected, email } without throwing. */
export async function googleStatus() {
  if (!hasApp()) return { connected: false, reason: "app" };
  try {
    const saved = await getSetting("google");
    if (saved?.broken) return { connected: false, reason: "expired" };
    return saved?.refresh_token
      ? { connected: true, email: saved.email }
      : { connected: false, reason: "account" };
  } catch {
    return { connected: false, reason: "storage" };
  }
}

/** Busy time across every calendar in the account. */
export async function busyTimes(timeMin, timeMax) {
  const list = await api("/users/me/calendarList", {
    query: { minAccessRole: "freeBusyReader" },
  });
  const items = (list.items || [])
    .filter((c) => !c.deleted)
    .map((c) => ({ id: c.id }));
  if (!items.length) items.push({ id: "primary" });
  const fb = await api("/freeBusy", {
    method: "POST",
    body: { timeMin, timeMax, items },
  });
  return Object.values(fb.calendars || {}).flatMap((c) => c.busy || []);
}

function eventBody({
  summary,
  description,
  start,
  end,
  guestEmail,
  guestName,
  location,
}) {
  return {
    summary,
    description,
    location,
    start: { dateTime: start },
    end: { dateTime: end },
    attendees: [{ email: guestEmail, displayName: guestName }],
    reminders: {
      useDefault: false,
      overrides: [
        { method: "email", minutes: 60 },
        { method: "popup", minutes: 10 },
      ],
    },
  };
}

/** Creates the call in the primary calendar; invites the guest. */
export async function createEvent({ meet, requestId, ...fields }) {
  const body = eventBody(fields);
  if (meet)
    body.conferenceData = {
      createRequest: {
        requestId,
        conferenceSolutionKey: { type: "hangoutsMeet" },
      },
    };
  const ev = await api("/calendars/primary/events", {
    method: "POST",
    body,
    query: { conferenceDataVersion: "1", sendUpdates: "all" },
  });
  return { id: ev.id, meetUrl: ev.hangoutLink || null };
}

export async function moveEvent(id, { start, end, description, location }) {
  const patch = { start: { dateTime: start }, end: { dateTime: end } };
  if (description) patch.description = description;
  if (location) patch.location = location;
  return api(`/calendars/primary/events/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: patch,
    query: { sendUpdates: "all" },
  });
}

export async function deleteEvent(id) {
  return api(`/calendars/primary/events/${encodeURIComponent(id)}`, {
    method: "DELETE",
    query: { sendUpdates: "all" },
  });
}

/** One-time connect: exchanges the OAuth code and stores the refresh token. */
export async function saveConnection(code, redirectUri) {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    signal: AbortSignal.timeout(10000),
    body: new URLSearchParams({
      code,
      client_id: env("GOOGLE_CLIENT_ID"),
      client_secret: env("GOOGLE_CLIENT_SECRET"),
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.refresh_token)
    throw new Error("Google did not return a refresh token");
  cached = {
    token: data.access_token,
    exp: Date.now() + (data.expires_in || 3600) * 1000,
  };
  // The primary calendar's id is the account's email address.
  const primary = await fetch(`${API}/calendars/primary`, {
    headers: { Authorization: `Bearer ${data.access_token}` },
  }).then((r) => r.json());
  const email = String(primary.id || "").toLowerCase();
  if (email !== GOOGLE_ACCOUNT) {
    cached = null;
    throw new Error(
      `Please connect ${GOOGLE_ACCOUNT} (you signed in as ${email || "another account"}).`
    );
  }
  await setSetting("google", {
    refresh_token: data.refresh_token,
    email,
    connected_at: new Date().toISOString(),
  });
  return email;
}

export const googleAuthUrl = (redirectUri, state) =>
  `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
    client_id: env("GOOGLE_CLIENT_ID"),
    redirect_uri: redirectUri,
    response_type: "code",
    scope: GOOGLE_SCOPE,
    access_type: "offline",
    prompt: "consent",
    login_hint: GOOGLE_ACCOUNT,
    state,
  })}`;
