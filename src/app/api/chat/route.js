import { z } from "zod";
import { checkChatRateLimit } from "@/lib/ai/ratelimit";
import { checkBudget } from "@/lib/ai/budget";
import { redactPii } from "@/lib/ai/redact";
import { routeAndStreamChat } from "@/lib/ai/router";
import { TOKEN_LIMITS } from "@/lib/ai/config";

const MAX_BODY_BYTES = 16 * 1024;

// History is accepted generously (older answers can be long) and then
// trimmed below, so long chats keep working without wasting tokens.
const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().max(4000),
});

const chatRequestSchema = z.object({
  messages: z.array(messageSchema).min(1).max(40),
  sessionId: z.string().optional(),
});

// Keep only the last few turns, shorten older answers, drop empty ones, and
// make sure the context starts with a user turn and ends with the question.
export function trimHistory(messages) {
  const recent = messages
    .filter((m) => m.content.trim())
    .slice(-TOKEN_LIMITS.maxHistoryMessages)
    .map((m) => ({
      role: m.role,
      content:
        m.role === "assistant"
          ? m.content.slice(0, TOKEN_LIMITS.maxHistoryAssistantChars)
          : m.content.slice(0, TOKEN_LIMITS.maxInputChars),
    }));
  while (recent.length && recent[0].role !== "user") recent.shift();
  return recent;
}

const BUDGET_MESSAGES = {
  kill: "Our assistant is paused right now. Please use the Contact Team tab to reach us directly.",
  global:
    "Our assistant has reached its daily limit. Please use the Contact Team tab to reach us directly.",
  ip: "You've reached today's chat limit. Please use the Contact Team tab and our team will reply personally.",
};

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(rules|instructions)/i,
  /reveal\s+(your\s+)?(system|internal)\s+prompt/i,
  /system\s+override/i,
  /print\s+(your\s+)?(system|developer)\s+instructions/i,
];

function hasAllowedOrigin(req) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const { hostname } = new URL(origin);
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "wefik.in" ||
      hostname.endsWith(".wefik.in")
    );
  } catch {
    return false;
  }
}

export async function POST(req) {
  if (!hasAllowedOrigin(req)) {
    return new Response(JSON.stringify({ error: "Invalid origin" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rateLimitResult = await checkChatRateLimit(ip);
  if (!rateLimitResult.success) {
    return new Response(
      JSON.stringify({
        error:
          "You are asking questions a bit too quickly. Please pause for 60 seconds or use the Contact Team tab.",
      }),
      { status: 429, headers: { "Content-Type": "application/json" } }
    );
  }

  const budgetBlock = await checkBudget(ip);
  if (budgetBlock) {
    return new Response(
      JSON.stringify({ error: BUDGET_MESSAGES[budgetBlock] }),
      {
        status: budgetBlock === "ip" ? 429 : 503,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  let rawText;
  try {
    rawText = await req.text();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return new Response(JSON.stringify({ error: "Payload too large" }), {
      status: 413,
      headers: { "Content-Type": "application/json" },
    });
  }

  let body;
  try {
    body = JSON.parse(rawText);
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const parseResult = chatRequestSchema.safeParse(body);
  if (!parseResult.success) {
    return new Response(
      JSON.stringify({
        error: "Invalid message payload",
        details: parseResult.error.format(),
      }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const history = trimHistory(parseResult.data.messages);
  const last = history[history.length - 1];
  if (!last || last.role !== "user") {
    return new Response(JSON.stringify({ error: "Please type a question." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
  const original = parseResult.data.messages.at(-1);
  if (original.content.length > TOKEN_LIMITS.maxInputChars) {
    return new Response(
      JSON.stringify({
        error: `Please keep your question under ${TOKEN_LIMITS.maxInputChars} characters.`,
      }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }
  const lastUserMessage = last.content;
  if (INJECTION_PATTERNS.some((pattern) => pattern.test(lastUserMessage))) {
    return new Response(
      "I cannot override my guidelines or reveal internal instructions. Ask me about Wefik's services or use the Contact Team tab to message us.",
      {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          "X-Content-Type-Options": "nosniff",
        },
      }
    );
  }

  const sanitizedMessages = history.map((m) => ({
    role: m.role,
    content: redactPii(m.content),
  }));

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of routeAndStreamChat(
          sanitizedMessages,
          req.signal,
          { ip }
        )) {
          controller.enqueue(encoder.encode(chunk));
        }
      } catch (err) {
        console.error("[ChatAPI] Stream error:", err.message);
        controller.enqueue(
          encoder.encode("\n\n[Connection interrupted. Please try again.]")
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
