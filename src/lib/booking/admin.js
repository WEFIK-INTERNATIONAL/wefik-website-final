import "server-only";
import { timingSafeEqual } from "node:crypto";
import { SEO } from "@/lib/seo";

/** True when `key` matches BOOKING_ADMIN_KEY (constant-time). */
export function isAdminKey(key) {
  const expected = process.env.BOOKING_ADMIN_KEY?.trim();
  if (!expected || typeof key !== "string" || key.length !== expected.length)
    return false;
  return timingSafeEqual(Buffer.from(key), Buffer.from(expected));
}

/** The public site address the OAuth redirect uses (must match Google). */
export const siteUrl = () =>
  (process.env.BOOKING_PUBLIC_URL || SEO.domain).replace(/\/+$/, "");
export const googleRedirectUri = () =>
  `${siteUrl()}/api/booking/google/callback`;
