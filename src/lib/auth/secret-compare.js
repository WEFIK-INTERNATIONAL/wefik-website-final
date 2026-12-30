import { createHash, timingSafeEqual } from "node:crypto";

/** Constant-time comparison of two secrets of any length. */
export function safeSecretEqual(provided, expected) {
  const a = createHash("sha256").update(String(provided)).digest();
  const b = createHash("sha256").update(String(expected)).digest();
  return timingSafeEqual(a, b);
}
