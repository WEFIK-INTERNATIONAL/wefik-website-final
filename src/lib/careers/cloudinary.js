import "server-only";
import { createHash, randomUUID } from "node:crypto";

// Resume storage on Cloudinary. Files are uploaded as private ("authenticated")
// raw files, so they have no public address: staff open them through
// download links that the portal signs and that expire after a few minutes.

const env = (k) => process.env[k]?.trim() || "";
const cloud = () => env("CLOUDINARY_CLOUD_NAME");
export const RESUME_FOLDER = "wefik/careers/resumes";

export const isStorageConfigured = () =>
  Boolean(cloud() && env("CLOUDINARY_API_KEY") && env("CLOUDINARY_API_SECRET"));

/** Cloudinary's request signature: sorted params, joined, plus the secret, SHA-1. */
export function signParams(params, secret) {
  const base = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== "")
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1")
    .update(base + secret)
    .digest("hex");
}

const signed = (params) => ({
  ...params,
  api_key: env("CLOUDINARY_API_KEY"),
  signature: signParams(params, env("CLOUDINARY_API_SECRET")),
});

/** Uploads a resume. Returns { publicId, bytes, format }. */
export const uploadResume = (buf, type) =>
  uploadPrivateFile(buf, type, RESUME_FOLDER, "resume");

/**
 * Uploads any file as a private ("authenticated") raw file under `folder`.
 * `type` is { ext, mime } from a byte-sniffing check. Returns
 * { publicId, bytes, format }.
 */
export async function uploadPrivateFile(buf, type, folder, baseName = "file") {
  const params = {
    folder,
    public_id: `${randomUUID()}.${type.ext}`,
    timestamp: Math.floor(Date.now() / 1000),
    type: "authenticated",
  };
  const form = new FormData();
  for (const [k, v] of Object.entries(signed(params)))
    form.append(k, String(v));
  form.append(
    "file",
    new Blob([buf], { type: type.mime }),
    `${baseName}.${type.ext}`
  );

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloud()}/raw/upload`,
    {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(20000),
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.public_id) {
    throw new Error(
      `Cloudinary upload failed: ${data.error?.message || res.status}`
    );
  }
  return { publicId: data.public_id, bytes: data.bytes, format: type.ext };
}

/** A download link for a private resume, valid for `seconds`. */
export function resumeDownloadUrl(publicId, seconds = 600) {
  const params = {
    public_id: publicId,
    timestamp: Math.floor(Date.now() / 1000),
    expires_at: Math.floor(Date.now() / 1000) + seconds,
    type: "authenticated",
    attachment: "false",
  };
  const query = new URLSearchParams(
    Object.entries(signed(params)).map(([k, v]) => [k, String(v)])
  );
  return `https://api.cloudinary.com/v1_1/${cloud()}/raw/download?${query}`;
}

/** Whether the credentials work: true, false, or null when not configured. */
export async function checkStorage() {
  if (!isStorageConfigured()) return null;
  try {
    const auth = Buffer.from(
      `${env("CLOUDINARY_API_KEY")}:${env("CLOUDINARY_API_SECRET")}`
    ).toString("base64");
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud()}/ping`, {
      headers: { Authorization: `Basic ${auth}` },
      signal: AbortSignal.timeout(6000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Permanently deletes a stored resume. Returns true when it's gone
 * (including when it was already gone), false when Cloudinary refused.
 */
export async function deleteResume(publicId) {
  if (!publicId) return true;
  const params = {
    public_id: publicId,
    timestamp: Math.floor(Date.now() / 1000),
    type: "authenticated",
    invalidate: "true",
  };
  const form = new FormData();
  for (const [k, v] of Object.entries(signed(params)))
    form.append(k, String(v));
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloud()}/raw/destroy`,
    {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(15000),
    }
  );
  const data = await res.json().catch(() => ({}));
  return res.ok && (data.result === "ok" || data.result === "not found");
}
