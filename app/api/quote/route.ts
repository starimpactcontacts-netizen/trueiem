import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
const BRIDGE = process.env.EVE_CHECKOUT_BRIDGE || "https://itflew.com/api/eve";

// Local price for a region (?c=XX, or the visitor's own country), plus whether Klarna is offered there.
export async function GET(req: Request) {
  const detected = (req.headers.get("x-vercel-ip-country") || "").toUpperCase();
  const c = (new URL(req.url).searchParams.get("c") || "").toUpperCase();
  const country = /^[A-Z]{2}$/.test(c) ? c : detected;
  try {
    const r = await fetch(`${BRIDGE}?quote=6&country=${encodeURIComponent(country)}${country === "EU" ? `&from=${encodeURIComponent(detected)}` : ""}`, { next: { revalidate: 3600 } });
    const j = await r.json();
    return NextResponse.json({ currency: j.currency || "usd", amount: j.amount || 0, air: Number(j.air) || 0, klarna: !!j.klarna, pk: j.pk || "", monthly: typeof j.monthly === "string" ? j.monthly : "", month: Number(j.month) || 0, home: typeof j.home === "string" ? j.home : "", country: j.country || country, detected });
  } catch {
    return NextResponse.json({ currency: "usd", amount: 0, klarna: false, pk: "", country, detected });
  }
}
