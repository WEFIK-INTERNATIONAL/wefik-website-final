import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import { AI_AND_SEARCH_CRAWLERS } from "@/lib/crawlers";

describe("robots.txt", () => {
  const { rules } = robots();

  it("keeps private areas closed to every crawler, named ones included", () => {
    // A named group replaces the * group for that bot, so each must repeat it.
    for (const r of rules) {
      for (const path of ["/portal", "/api/", "/studio", "/login"]) {
        expect(r.disallow).toContain(path);
      }
    }
  });

  it("names the AI and search crawlers explicitly", () => {
    const named = rules.flatMap((r) => [r.userAgent].flat());
    for (const bot of [
      "GPTBot",
      "OAI-SearchBot",
      "ClaudeBot",
      "PerplexityBot",
      "Google-Extended",
      "Bingbot",
    ]) {
      expect(AI_AND_SEARCH_CRAWLERS).toContain(bot);
      expect(named).toContain(bot);
    }
  });
});
