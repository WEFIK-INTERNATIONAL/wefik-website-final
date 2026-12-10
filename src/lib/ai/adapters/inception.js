/**
 * Inception Labs (Mercury) Provider Adapter (Streaming)
 * OpenAI-compatible API: https://api.inceptionlabs.ai/v1/chat/completions
 * Key: INCEPTION_API_KEY (set in Vercel, never in code).
 */

import { AI_MODELS, TOKEN_LIMITS, SYSTEM_PROMPT } from "../config.js";

export async function* streamInception(messages, signal) {
  const apiKey = process.env.INCEPTION_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("INCEPTION_API_KEY missing");
  }

  const res = await fetch("https://api.inceptionlabs.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: AI_MODELS.inception,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      max_tokens: TOKEN_LIMITS.maxOutputTokens,
      stream: true,
    }),
    signal,
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => "");
    throw new Error(
      `Inception API Error (${res.status}): ${errorText.slice(0, 300)}`
    );
  }

  // A non-streaming JSON reply is handled too, in case the API ignores `stream`.
  if (res.headers.get("content-type")?.includes("application/json")) {
    const json = await res.json();
    const text = json.choices?.[0]?.message?.content || "";
    if (text) yield text;
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed === "data: [DONE]") continue;
      if (trimmed.startsWith("data:")) {
        try {
          const json = JSON.parse(trimmed.slice(5).trim());
          const chunk = json.choices?.[0]?.delta?.content || "";
          if (chunk) yield chunk;
        } catch {
          // ignore malformed JSON chunk
        }
      }
    }
  }
}
