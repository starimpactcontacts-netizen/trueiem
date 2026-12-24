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
  if (!key || !s || !/^cs_[A-Za-z0-9_]{10,200}$/.test(s)) redirect("/");
  const r = await fetch(`${process.env.STRIPE_API_BASE || "https://api.stripe.com"}/v1/checkout/sessions/${s}`, { headers: { Authorization: `Bearer ${key}` }, cache: "no-store" });
  const j = r.ok ? await r.json() : null;
  if (!j || j.payment_status !== "paid") redirect("/");
  const doc = await loadDoc();
  const ref = "EH" + String(j.id).slice(-8).toUpperCase();
  return <Site doc={doc} thanks={{ ref, email: j.customer_details?.email || null }} />;
}
