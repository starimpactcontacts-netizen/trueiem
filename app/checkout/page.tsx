import type { Metadata } from "next";
import { loadDoc, modelsOf } from "@/lib/content";
import Checkout, { Closed, Resume } from "../Checkout";
import CryptoCheckout from "../CryptoCheckout";
import { headers } from "next/headers";
import { REGIONS, money, payLater, planAir, type Quote } from "@/lib/regions";
import { priced } from "@/lib/pricing";
import { fetchQuote } from "@/lib/quote";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Checkout | Eveholm", robots: { index: false } };

type P = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function CheckoutPage({ searchParams }: P) {
  const q = await searchParams;
  const one = (k: string) => (typeof q[k] === "string" ? (q[k] as string) : "");
  const doc = await loadDoc();
  // The "pay the rest" link from a reservation email. What was reserved comes from the payment itself.
  const reserved = /^pi_[A-Za-z0-9]{10,60}$/.test(one("reserved")) ? one("reserved") : "";
  if (reserved) {
    const r = await fetch(`${process.env.EVE_CHECKOUT_BRIDGE || "https://itflew.com/api/eve"}?reserved=${reserved}`, { cache: "no-store" }).then((x) => (x.ok || x.status === 404 ? x.json() : null)).catch(() => null) as { model?: string | null; build?: string; country?: string } | null;
    const held = modelsOf(doc).find((x) => x.slug === r?.model);
    if (!held) return <Closed gone={!!r} />;
    const at = REGIONS[r?.country || ""] ? r!.country! : "US";
    const here = ((await headers()).get("x-vercel-ip-country") || "").toUpperCase();
    return <Checkout slug={held.slug} name={held.name} build={r?.build || ""} photo={held.photos.find((x) => x?.kind === "image")?.url || ""} billing={doc.shop.billingName || "EVEHOLM"}
      delivery="sea" plan={false} month={null} later={false} airOk swap={null} eu={false} country={at} home={at === "US" || at === "EU" ? here || at : at} failed={one("failed") === "1"} reserved={reserved} options={doc.products?.[held.slug]?.options} />;
  }
  const m = modelsOf(doc).find((x) => x.slug === one("model"));
  const item = m && priced(doc, m.slug, one("build"));
  if (!m || !item?.total) return <Resume />;
  const build = item.build, only = { slug: m.slug, build };
  const photo = m.photos.find((x) => x?.kind === "image")?.url || "";
  const delivery = one("delivery") === "air" ? "air" as const : "sea" as const;
  const country = REGIONS[one("country")] ? one("country") : "US";
  // Where the parcel most likely goes: the picked country, or where the visitor is if they shop in dollars or euros.
  const seen = ((await headers()).get("x-vercel-ip-country") || "").toUpperCase();
  const home = country === "US" || country === "EU" ? seen || country : country;
  const c = doc.shop.crypto;
  if (one("pay") === "crypto" && c?.address) return (
    <CryptoCheckout slug={m.slug} name={m.name} build={build} photo={photo} delivery={delivery} country={home}
      price={item.total / 100} sea={Number(doc.shop.shipCents || 0) / 100} coin={c.coin || "USDT"} network={c.network || "Solana"} address={c.address} />
  );
  const reserve = one("reserve") === "1" && !!doc.products?.[m.slug]?.reserve;
  const plan = one("plan") === "1" && !reserve;
  // Buyers who picked EU can come from any country; Klarna's plans depend on which one.
  const from = plan ? seen : "";
  const eu = plan && one("eu") === "1" && country !== "EU";
  const [quote, euro] = await Promise.all([plan ? fetchQuote(country, from, 4000, only) : null, eu ? fetchQuote("EU", country, 4000, only) : null]);
  const both = (x: Quote | null) => x?.month && x.amount ? { sea: money(x, x.month), air: money(x, Math.round((x.month * (x.amount + (x.air || 0))) / x.amount)) } : null;
  const month = both(quote), inEuro = both(euro);
  // Klarna only takes the buyer's own currency, so say why it isn't euros any more.
  const swap = quote && euro && inEuro ? {
    where: `Klarna charges in ${quote.currency.toUpperCase()} in ${country === "GB" ? "the UK" : REGIONS[country].name}.`,
    sea: `That's about ${inEuro.sea}/mo, ${money(euro, euro.amount)} in total.`, air: `That's about ${inEuro.air}/mo, ${money(euro, euro.amount + (euro.air || 0))} in total.`,
  } : null;
  return (
    <Checkout
      slug={m.slug} name={m.name} build={build}
      photo={photo}
      billing={doc.shop.billingName || "EVEHOLM"}
      delivery={plan && !planAir(quote) ? "sea" : delivery}
      plan={plan} month={month} later={payLater(quote)} airOk={!plan || planAir(quote)} swap={swap} eu={eu}
      country={country} home={home}
      failed={one("failed") === "1"} code={one("code").slice(0, 80)} reserve={reserve}
    />
  );
}
