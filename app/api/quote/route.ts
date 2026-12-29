import { NextResponse } from "next/server";
import { loadDoc } from "@/lib/content";
import { priced } from "@/lib/pricing";
import { fetchQuote } from "@/lib/quote";

export const dynamic = "force-dynamic";

// Local price for a region (?c=XX, or the visitor's own country), plus whether Klarna is offered there.
// ?model=&build= gives the price of that model with those options.
export async function GET(req: Request) {
  const detected = (req.headers.get("x-vercel-ip-country") || "").toUpperCase();
  const q = new URL(req.url).searchParams;
  const c = (q.get("c") || "").toUpperCase();
  const country = /^[A-Z]{2}$/.test(c) ? c : detected;
  const model = q.get("model") || "";
  const doc = model ? await loadDoc() : null;
  const item = doc?.products?.[model] ? { slug: model, build: priced(doc, model, q.get("build") || "").build } : undefined;
  return NextResponse.json((await fetchQuote(country, detected, 10000, item)) || { currency: "usd", amount: 0, klarna: false, pk: "", country, detected });
}
