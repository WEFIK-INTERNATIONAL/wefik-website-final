import { aiInstructionsText } from "@/lib/ai-instructions";
import { getWefikCatalog } from "@/lib/wefik-catalog";

// The AI instructions page as plain text, for assistants and crawlers.
export const revalidate = 86400;

export async function GET() {
  return new Response(aiInstructionsText(await getWefikCatalog()), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
