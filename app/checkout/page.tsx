import type { Metadata } from "next";
import { loadDoc, modelsOf, priceCents } from "@/lib/content";
import Checkout, { Resume } from "../Checkout";
import CryptoCheckout from "../CryptoCheckout";
import { REGIONS, money } from "@/lib/regions";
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
      price={(priceCents(doc.shop.price) || 0) / 100} sea={Number(doc.shop.shipCents || 0) / 100} coin={c.coin || "USDT"} network={c.network || "Solana"} />
  );
  const plan = one("plan") === "1";
  const quote = plan ? await fetchQuote(country, country, 4000) : null;
  const month = quote?.month && quote.amount ? { sea: money(quote, quote.month), air: money(quote, Math.round((quote.month * (quote.amount + (quote.air || 0))) / quote.amount)) } : null;
  return (
    <Checkout
      slug={m.slug} name={m.name} build={build}
      photo={photo}
      billing={doc.shop.billingName || "EVEHOLM"}
      delivery={delivery}
      plan={plan} month={month}
      country={country}
      failed={one("failed") === "1"}
    />
  );
}
