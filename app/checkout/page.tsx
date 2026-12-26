import type { Metadata } from "next";
import { loadDoc, modelsOf, priceCents } from "@/lib/content";
import Checkout, { Resume } from "../Checkout";
import CryptoCheckout from "../CryptoCheckout";
import { headers } from "next/headers";
import { REGIONS, money, payLater, planAir, type Quote } from "@/lib/regions";
import { fetchQuote } from "@/lib/quote";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Checkout | Eveholm", robots: { index: false } };

type P = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function CheckoutPage({ searchParams }: P) {
  const q = await searchParams;
  const one = (k: string) => (typeof q[k] === "string" ? (q[k] as string) : "");
  const doc = await loadDoc();
  const m = modelsOf(doc).find((x) => x.slug === one("model"));
  if (!m || !priceCents(doc.shop.price)) return <Resume />;
  const builds = doc.products?.[m.slug]?.builds?.map((b) => b.name) || [];
  const build = builds.includes(one("build")) ? one("build") : builds[0] || "";
  const photo = m.photos.find((x) => x?.kind === "image")?.url || "";
  const delivery = one("delivery") === "air" ? "air" as const : "sea" as const;
  const country = REGIONS[one("country")] ? one("country") : "US";
  const c = doc.shop.crypto;
  if (one("pay") === "crypto" && c?.address) return (
    <CryptoCheckout slug={m.slug} name={m.name} build={build} photo={photo} delivery={delivery} country={country}
      price={(priceCents(doc.shop.price) || 0) / 100} sea={Number(doc.shop.shipCents || 0) / 100} coin={c.coin || "USDT"} network={c.network || "Solana"} address={c.address} />
  );
  const plan = one("plan") === "1";
  // Buyers who picked EU can come from any country; Klarna's plans depend on which one.
  const from = plan ? ((await headers()).get("x-vercel-ip-country") || "").toUpperCase() : "";
  const eu = plan && one("eu") === "1" && country !== "EU";
  const [quote, euro] = await Promise.all([plan ? fetchQuote(country, from, 4000) : null, eu ? fetchQuote("EU", country, 4000) : null]);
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
      country={country}
      failed={one("failed") === "1"}
    />
  );
}
