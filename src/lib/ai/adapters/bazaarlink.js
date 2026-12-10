/**
 * BazaarLink (OpenAI-compatible gateway). Key: BAZAARLINK_API_KEY.
 *
 * Several models can be listed in BAZAARLINK_MODELS (comma-separated, best
 * first). If one fails or is rate-limited (common on :free models) the next
 * one is tried automatically, and a failing model rests for 2 minutes.
 */
import { streamChatCompletions } from "./openai-compatible.js";

export const DEFAULT_BAZAARLINK_MODELS = ["qwen/qwen3.7-flash:free"];

const resting = new Map(); // model -> time it failed
const REST_MS = 2 * 60 * 1000;

export function bazaarlinkModels() {
  const list = (process.env.BAZAARLINK_MODELS || "")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  return list.length ? list : DEFAULT_BAZAARLINK_MODELS;
}

function isResting(model) {
  const t = resting.get(model);
  if (!t) return false;
  if (Date.now() - t > REST_MS) {
    resting.delete(model);
    return false;
  }
  return true;
}

export async function* streamBazaarLink(messages, signal) {
  const apiKey = process.env.BAZAARLINK_API_KEY?.trim();
  if (!apiKey) throw new Error("BAZAARLINK_API_KEY missing");

  const models = bazaarlinkModels();
  const available = models.filter((m) => !isResting(m));
  let lastError = new Error("all BazaarLink models resting");

  for (const model of available.length ? available : models) {
    let yielded = false;
    try {
      for await (const chunk of streamChatCompletions({
        url: "https://api.bazaarlink.ai/v1/chat/completions",
        apiKey,
        model,
        messages,
        signal,
        headers: { "HTTP-Referer": "https://www.wefik.in", "X-Title": "WEFIK" },
        label: "BazaarLink",
      })) {
        yielded = true;
        yield chunk;
      }
      if (yielded) return;
      throw new Error(`BazaarLink ${model} returned an empty answer`);
    } catch (err) {
      if (yielded || signal?.aborted) throw err;
      resting.set(model, Date.now());
      lastError = err;
      console.warn("[BazaarLink]", err.message);
    }
  }
  throw lastError;
}
