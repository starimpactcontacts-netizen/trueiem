import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
const BRIDGE = process.env.EVE_CHECKOUT_BRIDGE || "https://itflew.com/api/eve";

// Local price for the visitor's country (and whether Klarna is offered there).
export async function GET(req: Request) {
  const country = req.headers.get("x-vercel-ip-country") || new URL(req.url).searchParams.get("c") || "";
  try {
    const r = await fetch(`${BRIDGE}?quote=1&country=${encodeURIComponent(country.slice(0, 2))}`, { next: { revalidate: 3600 } });
    const j = await r.json();
    return NextResponse.json({ currency: j.currency || "usd", amount: j.amount || 0, klarna: !!j.klarna, pk: j.pk || "", country: j.country || country });
  } catch {
    return NextResponse.json({ currency: "usd", amount: 0, klarna: false, pk: "", country });
  }
}
