import { cookies, headers } from "next/headers";
import { loadDoc } from "./content";
import { priced } from "./pricing";
import { REGIONS, type Quote } from "./regions";

const BRIDGE = process.env.EVE_CHECKOUT_BRIDGE || "https://itflew.com/api/eve";

// Local price for a region, plus whether Klarna is offered there. Null if it can't be loaded.
export async function fetchQuote(country: string, detected: string, timeout = 10000, item?: { slug: string; build: string }): Promise<Quote | null> {
  try {
    // Quotes are kept for an hour. The price is part of the address, so a new price is never served an old quote.
    const usd = priced(await loadDoc(), item?.slug || "", item?.build).total;
    const r = await fetch(`${BRIDGE}?quote=7&country=${encodeURIComponent(country)}${country === "EU" ? `&from=${encodeURIComponent(detected)}` : ""}${item ? `&${new URLSearchParams({ model: item.slug, build: item.build })}` : ""}&usd=${usd}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(timeout) });
    if (!r.ok) return null;
    const j = await r.json();
    return { currency: j.currency || "usd", amount: j.amount || 0, air: Number(j.air) || 0, rate: Number(j.rate) || 0, klarna: !!j.klarna, pk: j.pk || "", monthly: typeof j.monthly === "string" ? j.monthly : "", month: Number(j.month) || 0, home: typeof j.home === "string" ? j.home : "", country: j.country || country, detected };
  } catch {
    return null;
  }
}

// The visitor's region and prices, worked out before the page is sent, so it opens in the right currency.
export async function visitorQuote(): Promise<{ region: string; quote: Quote | null }> {
  const detected = ((await headers()).get("x-vercel-ip-country") || "").toUpperCase();
  const saved = (await cookies()).get("eve_region")?.value || "";
  const region = REGIONS[saved] ? saved : REGIONS[detected] ? detected : "US";
  return { region, quote: await fetchQuote(region, detected, 3000) };
}
