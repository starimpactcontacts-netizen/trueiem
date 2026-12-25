import type { Metadata } from "next";
import { loadDoc, modelsOf, priceCents } from "@/lib/content";
import Checkout, { Resume } from "../Checkout";
import { REGIONS } from "@/lib/regions";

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
  return (
    <Checkout
      slug={m.slug} name={m.name} build={build}
      photo={m.photos.find((x) => x?.kind === "image")?.url || ""}
      billing={doc.shop.billingName || "EVEHOLM"}
      delivery={one("delivery") === "air" ? "air" : "sea"}
      plan={one("plan") === "1"}
      country={REGIONS[one("country")] ? one("country") : "US"}
      failed={one("failed") === "1"}
    />
  );
}
