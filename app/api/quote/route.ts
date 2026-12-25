import { NextResponse } from "next/server";
import { fetchQuote } from "@/lib/quote";

export const dynamic = "force-dynamic";

// Local price for a region (?c=XX, or the visitor's own country), plus whether Klarna is offered there.
export async function GET(req: Request) {
  const detected = (req.headers.get("x-vercel-ip-country") || "").toUpperCase();
  const c = (new URL(req.url).searchParams.get("c") || "").toUpperCase();
  const country = /^[A-Z]{2}$/.test(c) ? c : detected;
  return NextResponse.json((await fetchQuote(country, detected)) || { currency: "usd", amount: 0, klarna: false, pk: "", country, detected });
}
