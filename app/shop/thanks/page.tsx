import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Site from "../../Site";
import { RegionProvider } from "../../Region";
import { visitorQuote } from "@/lib/quote";
import { loadDoc } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order received", robots: { index: false } };

type P = { searchParams: Promise<{ s?: string; payment_intent_client_secret?: string }> };

export default async function Thanks({ searchParams }: P) {
  const q = await searchParams;
  // Stripe returns the shopper with the payment's own secret; its hosted page uses the session id.
  const s = q.payment_intent_client_secret || q.s;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!s || !/^(cs_(live|test)_[A-Za-z0-9]{10,200}|pi_[A-Za-z0-9]{10,60}_secret_[A-Za-z0-9]{10,80})$/.test(s)) redirect("/");
  let paid = false, open = false, ref = "", email: string | null = null, held = false;
  try {
    if (key) {
      const r = await fetch(`${process.env.STRIPE_API_BASE || "https://api.stripe.com"}/v1/checkout/sessions/${s}`, { headers: { Authorization: `Bearer ${key}` }, cache: "no-store" });
      const j = r.ok ? await r.json() : null;
      paid = j?.payment_status === "paid"; ref = j?.metadata?.order_number || "EH" + String(j?.id || "").slice(-8).toUpperCase(); email = j?.customer_details?.email || null;
    } else {
      const r = await fetch(`${process.env.EVE_CHECKOUT_BRIDGE || "https://itflew.com/api/eve"}?s=${encodeURIComponent(s)}`, { cache: "no-store" });
      const j = r.ok ? await r.json() : null;
      paid = !!j?.paid; open = !!j?.open; ref = j?.ref || ""; email = j?.email || null; held = !!j?.reserved;
    }
  } catch {}
  if (!paid) redirect(open ? "/checkout" : "/");
  if (!key) {
    // Save the paid order on Eveholm's side (verified again through the bridge) so it shows in Orders and tracking.
    try {
      await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/eve_card_order`, { method: "POST", headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ session_id: s }), cache: "no-store" });
    } catch {}
  }
  const [doc, start] = await Promise.all([loadDoc(), visitorQuote()]);
  return <RegionProvider start={start}><Site doc={doc} thanks={{ ref, email, held }} /></RegionProvider>;
}
