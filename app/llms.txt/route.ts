import { loadDoc } from "@/lib/content";
import { llmsTxt } from "@/lib/agent";

export const dynamic = "force-dynamic";

export async function GET() {
  return new Response(llmsTxt(await loadDoc()), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, s-maxage=300" } });
}
