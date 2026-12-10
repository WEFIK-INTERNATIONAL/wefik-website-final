/**
 * Shared streaming client for OpenAI-compatible chat APIs
 * (Inception/Mercury, BazaarLink, ...). Yields text chunks.
 * Throws before yielding anything if the request fails, so the router can
 * move on to the next model or provider.
 */

import { TOKEN_LIMITS, SYSTEM_PROMPT } from "../config.js";

export async function* streamChatCompletions({
  url,
  apiKey,
  model,
  messages,
  signal,
  headers = {},
  label = "AI",
}) {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...headers,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      max_tokens: TOKEN_LIMITS.maxOutputTokens,
      temperature: 0.4,
      stream: true,
    }),
    signal: signal
      ? AbortSignal.any([signal, AbortSignal.timeout(25000)])
      : AbortSignal.timeout(25000),
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => "");
    throw new Error(
      `${label} ${model} error (${res.status}): ${errorText.slice(0, 200)}`
    );
  }

  // Some APIs ignore `stream` and send one JSON reply.
  if (res.headers.get("content-type")?.includes("application/json")) {
    const json = await res.json();
    const text = json.choices?.[0]?.message?.content || "";
    if (text) yield stripThinking(text);
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let inThink = false;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const data = trimmed.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      let chunk = "";
      try {
        chunk = JSON.parse(data).choices?.[0]?.delta?.content || "";
      } catch {
        continue; // ignore malformed chunk
      }
      // Reasoning models (e.g. Qwen) may stream <think>…</think> first;
      // visitors should only see the answer.
      if (chunk.includes("<think>")) inThink = true;
      if (inThink) {
        const end = chunk.indexOf("</think>");
        if (end === -1) continue;
        inThink = false;
        chunk = chunk.slice(end + 8);
      }
      if (chunk) yield chunk;
    }
  }
}

export function stripThinking(text) {
  return text.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
}
