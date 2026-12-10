import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Redis unavailable: cache and budget fall back gracefully.
vi.mock("../../src/lib/redis.js", () => ({
  redis: new Proxy(
    {},
    { get: () => () => Promise.reject(new Error("no redis")) }
  ),
}));

const { routeAndStreamChat, cannedReply, providerOrder } =
  await import("@/lib/ai/router");
const { isChatbotAvailable } = await import("@/lib/ai/providers");
const { trimHistory } = await import("@/app/api/chat/route");

const KEYS = [
  "INCEPTION_API_KEY",
  "GROQ_API_KEY",
  "GEMINI_API_KEY",
  "DEEPSEEK_API_KEY",
  "OPENROUTER_API_KEY",
  "NEXT_PUBLIC_CHATBOT_ENABLED",
  "CHATBOT_KILL_SWITCH",
];

function sse(...chunks) {
  const body =
    chunks
      .map(
        (c) =>
          `data: ${JSON.stringify({ choices: [{ delta: { content: c } }] })}\n\n`
      )
      .join("") + "data: [DONE]\n\n";
  return new Response(body, {
    headers: { "content-type": "text/event-stream" },
  });
}

async function collect(gen) {
  let out = "";
  for await (const c of gen) out += c;
  return out;
}

describe("chatbot availability", () => {
  beforeEach(() => KEYS.forEach((k) => delete process.env[k]));

  it("is hidden with no AI keys", () => {
    expect(isChatbotAvailable()).toBe(false);
  });
  it("shows as soon as any key is set", () => {
    process.env.GROQ_API_KEY = "g";
    expect(isChatbotAvailable()).toBe(true);
  });
  it("respects the off switches", () => {
    process.env.GROQ_API_KEY = "g";
    process.env.NEXT_PUBLIC_CHATBOT_ENABLED = "false";
    expect(isChatbotAvailable()).toBe(false);
    delete process.env.NEXT_PUBLIC_CHATBOT_ENABLED;
    process.env.CHATBOT_KILL_SWITCH = "true";
    expect(isChatbotAvailable()).toBe(false);
  });
});

describe("router", () => {
  let fetchMock;
  beforeEach(() => {
    KEYS.forEach((k) => delete process.env[k]);
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("answers greetings without calling a model", async () => {
    process.env.INCEPTION_API_KEY = "k";
    expect(cannedReply("Hello!")).toContain("WEFIK");
    const out = await collect(
      routeAndStreamChat([{ role: "user", content: "hi" }])
    );
    expect(out).toContain("WEFIK");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("puts Mercury first and skips providers without keys", () => {
    process.env.INCEPTION_API_KEY = "k";
    process.env.GROQ_API_KEY = "g";
    expect(providerOrder("faq")).toEqual(["inception", "groq"]);
  });

  it("streams from Mercury with the right request", async () => {
    process.env.INCEPTION_API_KEY = "sk_test";
    fetchMock.mockResolvedValue(sse("We build ", "websites."));
    const out = await collect(
      routeAndStreamChat([{ role: "user", content: "What does WEFIK do?" }])
    );
    expect(out).toBe("We build websites.");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.inceptionlabs.ai/v1/chat/completions");
    expect(init.headers.Authorization).toBe("Bearer sk_test");
    const body = JSON.parse(init.body);
    expect(body.model).toBe("mercury-3");
    expect(body.max_tokens).toBe(350);
    expect(body.messages[0].role).toBe("system");
  });

  it("falls back to the next provider when Mercury fails", async () => {
    process.env.INCEPTION_API_KEY = "k";
    process.env.GROQ_API_KEY = "g";
    fetchMock
      .mockResolvedValueOnce(new Response("down", { status: 500 }))
      .mockResolvedValueOnce(sse("From Groq"));
    const out = await collect(
      routeAndStreamChat([{ role: "user", content: "Do you build CRMs?" }])
    );
    expect(out).toBe("From Groq");
    expect(fetchMock.mock.calls[1][0]).toContain("api.groq.com");
  });
});

describe("trimHistory", () => {
  it("keeps recent turns, shortens old answers and starts with a user turn", () => {
    const msgs = [
      { role: "assistant", content: "Welcome" },
      ...Array.from({ length: 10 }, (_, i) => ({
        role: i % 2 ? "assistant" : "user",
        content: i % 2 ? "a".repeat(3000) : `q${i}`,
      })),
      { role: "user", content: "last" },
    ];
    const out = trimHistory(msgs);
    expect(out.length).toBeLessThanOrEqual(6);
    expect(out[0].role).toBe("user");
    expect(out.at(-1).content).toBe("last");
    expect(out.every((m) => m.content.length <= 1000)).toBe(true);
  });
});
