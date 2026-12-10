/**
 * Daily token budget & kill switch.
 * Uses Upstash Redis when configured, so limits hold across every server
 * instance; falls back to per-instance memory otherwise.
 */

import crypto from "crypto";
import { redis } from "../redis.js";
import { TOKEN_LIMITS } from "./config.js";

const memory = new Map(); // key -> tokens, for the in-memory fallback
let memoryDay = "";

const today = () => new Date().toISOString().slice(0, 10);
const ipKey = (ip) =>
  crypto.createHash("sha256").update(String(ip)).digest("hex").slice(0, 24);
const keys = (ip) => {
  const d = today();
  return {
    global: `wefik:chat:tokens:${d}`,
    ip: `wefik:chat:tokens:${d}:ip:${ipKey(ip)}`,
  };
};

function memoryGet(key) {
  if (memoryDay !== today()) {
    memory.clear();
    memoryDay = today();
  }
  return memory.get(key) || 0;
}

export function isKillSwitchActive() {
  return process.env.CHATBOT_KILL_SWITCH === "true";
}

// Returns null when the request may go ahead, or "kill" | "global" | "ip".
export async function checkBudget(ip = "unknown") {
  if (isKillSwitchActive()) return "kill";
  const k = keys(ip);
  let used;
  try {
    const [g, i] = await redis.mget(k.global, k.ip);
    used = { global: Number(g) || 0, ip: Number(i) || 0 };
  } catch {
    used = { global: memoryGet(k.global), ip: memoryGet(k.ip) };
  }
  if (used.global >= TOKEN_LIMITS.dailyGlobalTokenCap) return "global";
  if (used.ip >= TOKEN_LIMITS.dailyIpCap) return "ip";
  return null;
}

export async function recordTokenUsage(tokenCount, ip = "unknown") {
  const k = keys(ip);
  const n = Math.max(0, Math.ceil(tokenCount));
  try {
    await Promise.all([
      redis.incrby(k.global, n).then(() => redis.expire(k.global, 172800)),
      redis.incrby(k.ip, n).then(() => redis.expire(k.ip, 172800)),
    ]);
  } catch {
    memory.set(k.global, memoryGet(k.global) + n);
    memory.set(k.ip, memoryGet(k.ip) + n);
  }
}

// Kept for compatibility: true when the kill switch is on.
export function isBudgetExceeded() {
  return isKillSwitchActive();
}
