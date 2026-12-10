/**
 * Inception Labs (Mercury). Key: INCEPTION_API_KEY. Model: INCEPTION_MODEL.
 */
import { AI_MODELS } from "../config.js";
import { streamChatCompletions } from "./openai-compatible.js";

export async function* streamInception(messages, signal) {
  const apiKey = process.env.INCEPTION_API_KEY?.trim();
  if (!apiKey) throw new Error("INCEPTION_API_KEY missing");
  yield* streamChatCompletions({
    url: "https://api.inceptionlabs.ai/v1/chat/completions",
    apiKey,
    model: AI_MODELS.inception,
    messages,
    signal,
    label: "Inception",
  });
}
