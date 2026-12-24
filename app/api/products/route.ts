import { NextResponse } from "next/server";
import { loadDoc } from "@/lib/content";
import { catalog, delivery, SITE } from "@/lib/agent";
import { COUNTRY_NAMES } from "@/lib/countries";

export const dynamic = "force-dynamic";

// Public catalog for AI agents. Checkout: POST /api/checkout (see /llms.txt).
export async function GET() {
  const doc = await loadDoc();
  return NextResponse.json({
    store: "Eveholm",
    minimum_age: 18,
    products: catalog(doc),
    delivery: delivery(doc),
    ships_to: COUNTRY_NAMES.map(([c]) => c),
    returns_days: 14,
    contact: "hello@eveholm.com",
    guide: `${SITE}/llms.txt`,
  }, { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, s-maxage=300" } });
}
