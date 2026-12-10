/**
 * AI router: canned answers → cache → providers in order, with fallback.
 * Location: src/lib/ai/router.js
 *
 * Token-saving steps, cheapest first:
 *  1. Greetings / thanks get a fixed reply (no model call).
 *  2. Opening questions are cached in Redis for 6 hours.
 *  3. Clearly off-topic requests are declined without a model call.
 *  4. Providers are tried in order (BazaarLink, Mercury, Groq, …); each can
 *     try several models. A failing provider rests 60 s; the next answers.
 *  5. If all fail, an answer is built from site data (never a dead end).
 */

import crypto from "crypto";
import { redis } from "../redis.js";
import { MASCOT_NAME } from "./config.js";
import { streamInception } from "./adapters/inception.js";
import { streamBazaarLink } from "./adapters/bazaarlink.js";
import { offTopicReply, offlineAnswer } from "./knowledge.js";
import { streamGroq } from "./adapters/groq.js";
import { streamGemini } from "./adapters/gemini.js";
import { streamDeepSeek } from "./adapters/deepseek.js";
import { streamOpenRouter } from "./adapters/openrouter.js";
import { isProviderConfigured } from "./providers.js";
import { recordTokenUsage } from "./budget.js";

const STREAMS = {
  bazaarlink: streamBazaarLink,
  inception: streamInception,
  groq: streamGroq,
  gemini: streamGemini,
  deepseek: streamDeepSeek,
  openrouter: streamOpenRouter,
};

const circuitBreakers = new Map();
const CIRCUIT_TIMEOUT_MS = 60 * 1000;
const CACHE_TTL_SECONDS = 6 * 60 * 60;

function isCircuitOpen(provider) {
  const failureTime = circuitBreakers.get(provider);
  if (!failureTime) return false;
  if (Date.now() - failureTime > CIRCUIT_TIMEOUT_MS) {
    circuitBreakers.delete(provider);
    return false;
  }
  return true;
}

function tripCircuit(provider) {
  circuitBreakers.set(provider, Date.now());
}

export function normalizeQuery(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const GREETING =
  /^(hi+|hello+|hey+|hii+|yo|namaste|hola|good (morning|afternoon|evening)|hi there|hello there|hey there)( wefi)?$/;
const THANKS =
  /^(thanks?|thank you|thank u|thx|ty|ok(ay)?|cool|great|nice|bye|goodbye)( (so much|a lot|wefi))?$/;

// Fixed replies for small talk, so it never costs tokens.
export function cannedReply(text) {
  const q = normalizeQuery(text);
  if (!q) return null;
  if (GREETING.test(q)) {
    return `Hey there! I'm ${MASCOT_NAME}, WEFIK's AI sidekick. Fully caffeinated, zero coffee required. I can help with:\n\n- [Our services](/expertise): websites, apps, SEO, CRM, cloud and more\n- [Website Maintenance](/expertise/website-maintenance), our best-value plan\n- [Our products](/products)\n- A [free website audit](/free-website-audit)\n\nWhat are you working on?`;
  }
  if (THANKS.test(q)) {
    return "Anytime! That's what I'm here for (well, that and answering \"how much does a website cost?\" fifty times a day). If you'd like a human, tap **Talk to the team** or book a call.";
  }
  return null;
}

export function classifyIntent(lastMessageText) {
  const text = (lastMessageText || "").toLowerCase();
  const technical = [
    "code",
    "next.js",
    "react",
    "sanity",
    "tailwind",
    "api",
    "database",
    "postgres",
    "supabase",
    "architecture",
    "server",
    "ssr",
    "isr",
  ];
  if (technical.some((k) => text.includes(k))) return "technical";
  if (text.length < 80) return "faq";
  return "general";
}

// Provider order, best fit first. Providers without a key are skipped.
// Override with CHATBOT_PROVIDER_ORDER, e.g. "bazaarlink,inception,groq".
const ORDER = {
  technical: [
    "bazaarlink",
    "inception",
    "deepseek",
    "groq",
    "gemini",
    "openrouter",
  ],
  faq: ["bazaarlink", "inception", "groq", "gemini", "deepseek", "openrouter"],
  general: [
    "bazaarlink",
    "inception",
    "gemini",
    "groq",
    "deepseek",
    "openrouter",
  ],
};

export function providerOrder(intent) {
  const custom = (process.env.CHATBOT_PROVIDER_ORDER || "")
    .split(",")
    .map((p) => p.trim().toLowerCase())
    .filter((p) => STREAMS[p]);
  const base = ORDER[intent] || ORDER.general;
  const order = custom.length
    ? [...custom, ...base.filter((p) => !custom.includes(p))]
    : base;
  return order.filter((p) => isProviderConfigured(p) && !isCircuitOpen(p));
}

export async function* routeAndStreamChat(messages, signal, { ip } = {}) {
  const lastUserMsg = messages[messages.length - 1]?.content || "";
  const isOpening = messages.filter((m) => m.role === "user").length === 1;

  // 1. Small talk: fixed reply.
  const canned = cannedReply(lastUserMsg);
  if (canned) {
    yield canned;
    return;
  }

  // Clearly unrelated requests are declined without calling a model.
  const offTopic = offTopicReply(lastUserMsg);
  if (offTopic) {
    yield offTopic;
    return;
  }

  // 2. Cache for opening questions (follow-ups depend on earlier turns).
  const normalized = normalizeQuery(lastUserMsg);
  const cacheKey = `wefik:chat:cache:v2:${crypto
    .createHash("sha256")
    .update(normalized)
    .digest("hex")}`;
  if (isOpening) {
    try {
      const cached = await redis.get(cacheKey);
      if (cached) {
        yield String(cached);
        return;
      }
    } catch {
      // cache unavailable: carry on
    }
  }

  // 3. Providers in order until one answers.
  const intent = classifyIntent(normalized);
  let fullResponse = "";
  let answered = false;

  for (const name of providerOrder(intent)) {
    try {
      for await (const chunk of STREAMS[name](messages, signal)) {
        fullResponse += chunk;
        answered = true;
        yield chunk;
      }
      if (answered) break;
      throw new Error("empty response");
    } catch (err) {
      if (signal?.aborted) return;
      console.warn(`[Router] ${name} failed:`, err.message);
      tripCircuit(name);
      // A provider that already streamed part of an answer can't be swapped
      // mid-reply; stop there rather than repeating the answer.
      if (answered) break;
    }
  }

  // Every model unavailable: answer from WEFIK's own site data instead.
  if (!answered) {
    yield offlineAnswer(lastUserMsg);
    return;
  }

  // 4. Count tokens (approx. 4 characters each, incl. the context sent).
  const sentChars = messages.reduce((n, m) => n + m.content.length, 0);
  await recordTokenUsage((sentChars + fullResponse.length) / 4 + 400, ip);

  if (isOpening && fullResponse.length > 20) {
    try {
      await redis.set(cacheKey, fullResponse, { ex: CACHE_TTL_SECONDS });
    } catch {
      // ignore cache write error
    }
  }
}
