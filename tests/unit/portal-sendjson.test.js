import { describe, it, expect } from "vitest";
import { sendJson } from "@/app/(portal)/ui";

describe("sendJson double-submit guard", () => {
  it("sends identical requests in flight only once", async () => {
    let calls = 0;
    globalThis.fetch = async () => {
      calls++;
      await new Promise((r) => setTimeout(r, 20));
      return new Response(JSON.stringify({ ok: 1 }), { status: 200 });
    };
    const [a, b] = await Promise.all([
      sendJson("/x", "POST", { v: 1 }),
      sendJson("/x", "POST", { v: 1 }),
    ]);
    expect(calls).toBe(1);
    expect(a).toBe(b);
    await sendJson("/x", "POST", { v: 2 });
    expect(calls).toBe(2);
  });
});
