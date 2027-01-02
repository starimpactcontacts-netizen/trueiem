import { NextResponse } from "next/server";
import { loadDoc, modelsOf } from "@/lib/content";
import { COUNTRIES } from "@/lib/countries";
import { keyBuild, priced } from "@/lib/pricing";

export const dynamic = "force-dynamic";

const BRIDGE = process.env.EVE_CHECKOUT_BRIDGE || "https://itflew.com/api/eve";


export async function POST(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  let body: { slug?: unknown; build?: unknown; adult?: unknown; country?: unknown; plan?: unknown; delivery?: unknown; page?: unknown; secret?: unknown; email?: unknown; code?: unknown; reserve?: unknown; reserved?: unknown; creator?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }
  if (typeof body.build === "string") body.build = keyBuild(body.build);
  if (body.adult !== true) return NextResponse.json({ error: "Please confirm you are 18 or older." }, { status: 400 });
  if (!key) {
    // No Stripe key on this project: checkout runs through the shared Stripe account's bridge.
    try {
      // secret: read or change the payment that this checkout already opened.
      const by = typeof body.creator === "string" && /^([A-Z0-9]{3,20})?$/.test(body.creator) ? { creator: body.creator } : {};
      const change = typeof body.secret === "string" ? { secret: body.secret, delivery: body.delivery, email: body.email, ...by, ...(typeof body.build === "string" ? { build: body.build.slice(0, 200) } : {}) } : null;
      const r = await fetch(BRIDGE, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(change ?? { slug: body.slug, build: body.build, adult: true, plan: body.plan === true, ...by, page: body.page === true, ...(body.reserve === true ? { reserve: true } : {}), ...(typeof body.reserved === "string" ? { reserved: body.reserved.slice(0, 80) } : {}), ...(body.code ? { code: String(body.code).slice(0, 80) } : {}), delivery: body.delivery === "air" ? "air" : "sea", country: typeof body.country === "string" && /^[A-Z]{2}$/.test(body.country) ? body.country : req.headers.get("x-vercel-ip-country") || "" }), cache: "no-store" });
      const j = await r.json().catch(() => null);
      if (r.ok && j?.secret && (j?.pk || change)) return NextResponse.json(j);
      if (r.ok && j?.url) return NextResponse.json({ url: j.url });
      return NextResponse.json({ error: j?.error || "Checkout is unavailable right now. Try again shortly." }, { status: r.status === 400 ? 400 : 502 });
    } catch {
      return NextResponse.json({ error: "Checkout is unavailable right now. Try again shortly." }, { status: 502 });
    }
  }

  const doc = await loadDoc();
  const m = modelsOf(doc).find((x) => x.slug === body.slug);
  const item = m && priced(doc, m.slug, typeof body.build === "string" ? body.build : "");
  const amount = item?.total;
  if (!m || !amount) return NextResponse.json({ error: "This model is not available." }, { status: 400 });
  const build = item.build;

  const origin = new URL(req.url).origin;
  const air = body.delivery === "air";
  const ship = air ? 45000 : Math.max(0, Math.round(Number(doc.shop.shipCents || 0)) || 0);
  const f = new URLSearchParams();
  f.set("mode", "payment");
  f.set("line_items[0][quantity]", "1");
  f.set("line_items[0][price_data][currency]", "usd");
  f.set("line_items[0][price_data][unit_amount]", String(amount));
  f.set("line_items[0][price_data][product_data][name]", m.name);
  f.set("line_items[0][price_data][product_data][description]", [item.own ? "" : "Series 1", build].filter(Boolean).join(", ") || m.name);
  COUNTRIES.forEach((c, i) => f.set(`shipping_address_collection[allowed_countries][${i}]`, c));
  f.set("shipping_options[0][shipping_rate_data][type]", "fixed_amount");
  f.set("shipping_options[0][shipping_rate_data][display_name]", air ? "Air freight, 2-3 weeks" : "Sea freight, 3-4 weeks");
  f.set("shipping_options[0][shipping_rate_data][fixed_amount][amount]", String(ship));
  f.set("shipping_options[0][shipping_rate_data][fixed_amount][currency]", "usd");
  f.set("phone_number_collection[enabled]", "true");
  f.set("billing_address_collection", "auto");
  f.set("custom_text[submit][message]", "By paying you confirm you are 18 or older. Ships in one plain, unmarked box.");
  f.set("metadata[model]", m.slug);
  f.set("metadata[delivery]", air ? "air" : "sea");
  f.set("metadata[build]", build || "");
  f.set("payment_intent_data[metadata][model]", m.slug);
  f.set("payment_intent_data[metadata][build]", build || "");
  f.set("success_url", `${origin}/shop/thanks?s={CHECKOUT_SESSION_ID}`);
  f.set("cancel_url", `${origin}/shop/${m.slug}`);

  const r = await fetch(`${process.env.STRIPE_API_BASE || "https://api.stripe.com"}/v1/checkout/sessions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: f,
    cache: "no-store",
  });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j?.url) return NextResponse.json({ error: "Checkout is unavailable right now. Try again shortly." }, { status: 502 });
  return NextResponse.json({ url: j.url });
}
