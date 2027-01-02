import "server-only";

// Zoom Server-to-Server OAuth app (free Zoom account works; free meetings
// are limited to 40 minutes, longer than our 30-minute calls).
const env = (k) => process.env[k]?.trim() || "";
export const zoomConfigured = () =>
  Boolean(
    env("ZOOM_ACCOUNT_ID") && env("ZOOM_CLIENT_ID") && env("ZOOM_CLIENT_SECRET")
  );

let cached = null;

async function token() {
  if (cached && cached.exp > Date.now() + 60000) return cached.token;
  const basic = Buffer.from(
    `${env("ZOOM_CLIENT_ID")}:${env("ZOOM_CLIENT_SECRET")}`
  ).toString("base64");
  const res = await fetch(
    `https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${encodeURIComponent(env("ZOOM_ACCOUNT_ID"))}`,
    {
      method: "POST",
      headers: { Authorization: `Basic ${basic}` },
      signal: AbortSignal.timeout(8000),
    }
  );
  const data = await res.json();
  if (!res.ok || !data.access_token)
    throw new Error("Zoom token request failed");
  cached = {
    token: data.access_token,
    exp: Date.now() + (data.expires_in || 3600) * 1000,
  };
  return cached.token;
}

async function api(path, method, body) {
  const res = await fetch(`https://api.zoom.us/v2${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${await token()}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10000),
  });
  if (method !== "POST") {
    if (!res.ok && res.status !== 404)
      throw new Error(`Zoom ${method}: HTTP ${res.status}`);
    return null;
  }
  const data = await res.json();
  if (!res.ok) throw new Error(`Zoom ${method}: HTTP ${res.status}`);
  return data;
}

const zoomTime = (iso) => new Date(iso).toISOString().replace(/\.\d{3}Z$/, "Z");

export async function createZoomMeeting({ topic, start, duration, agenda }) {
  const m = await api("/users/me/meetings", "POST", {
    topic,
    agenda,
    type: 2,
    start_time: zoomTime(start),
    duration,
    timezone: "UTC",
    settings: {
      join_before_host: false,
      waiting_room: true,
      host_video: true,
      participant_video: true,
    },
  });
  return { id: String(m.id), url: m.join_url };
}

export const moveZoomMeeting = (id, { start, duration }) =>
  api(`/meetings/${encodeURIComponent(id)}`, "PATCH", {
    start_time: zoomTime(start),
    duration,
    timezone: "UTC",
  });

export const deleteZoomMeeting = (id) =>
  api(`/meetings/${encodeURIComponent(id)}`, "DELETE");
