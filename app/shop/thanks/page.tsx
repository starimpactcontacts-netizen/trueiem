import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Site from "../../Site";
import { loadDoc } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order received", robots: { index: false } };

type P = { searchParams: Promise<{ s?: string }> };

export default async function Thanks({ searchParams }: P) {
  const { s } = await searchParams;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!s || !/^cs_(live|test)_[A-Za-z0-9]{10,200}$/.test(s)) redirect("/");
  let paid = false, ref = "", email: string | null = null;
  try {
    if (key) {
      const r = await fetch(`${process.env.STRIPE_API_BASE || "https://api.stripe.com"}/v1/checkout/sessions/${s}`, { headers: { Authorization: `Bearer ${key}` }, cache: "no-store" });
      const j = r.ok ? await r.json() : null;
      paid = j?.payment_status === "paid"; ref = j?.metadata?.order_number || "EH" + String(j?.id || "").slice(-8).toUpperCase(); email = j?.customer_details?.email || null;
    } else {
      const r = await fetch(`${process.env.EVE_CHECKOUT_BRIDGE || "https://itflew.com/api/eve"}?s=${encodeURIComponent(s)}`, { cache: "no-store" });
      const j = r.ok ? await r.json() : null;
      paid = !!j?.paid; ref = j?.ref || ""; email = j?.email || null;
    }
  } catch {}
  if (!paid) redirect("/");
  const doc = await loadDoc();
  return <Site doc={doc} thanks={{ ref, email }} />;
}
