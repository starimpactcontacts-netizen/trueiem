"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { REGIONS, money, type Quote } from "@/lib/regions";
import { local, usd as dollars, type Priced } from "@/lib/pricing";
export { money };

const EU = new Set(["IE", "DE", "FR", "NL", "BE", "LU", "AT", "FI", "ES", "PT", "IT", "SE", "DK", "PL", "CZ", "GR", "RO", "HU", "BG", "HR", "SK", "SI", "LT", "LV", "EE", "CY", "MT"]);
const LOCAL = new Set([...EU, "GB", "CH", "NO"]);


// Region and prices the server already worked out for this visitor, so nothing opens in dollars first.
type Start = { region: string; quote: Quote | null };
const Ctx = createContext<Start>({ region: "US", quote: null });
export function RegionProvider({ start, children }: { start: Start; children: React.ReactNode }) {
  return <Ctx.Provider value={start}>{children}</Ctx.Provider>;
}

let region: string | null = null;
const subs = new Set<(r: string) => void>();
function saved() { try { const r = localStorage.getItem("eve_region"); return r && REGIONS[r] ? r : null; } catch { return null; } }
// Also a cookie, so the next page is sent in the right currency.
function remember(r: string) { document.cookie = `eve_region=${r}; Max-Age=31536000; Path=/; SameSite=Lax; Secure`; }
export function setRegion(r: string, save = true) {
  region = r;
  if (save) { try { localStorage.setItem("eve_region", r); } catch {} remember(r); }
  subs.forEach((f) => f(r));
}
export function useRegion() {
  const start = useContext(Ctx).region;
  const [r, setR] = useState<string>(start);
  useEffect(() => { const s = saved(); if (s && s !== start) remember(s); setR(region ?? s ?? start); subs.add(setR); return () => { subs.delete(setR); }; }, [start]);
  return r;
}

const cache: Record<string, Promise<Quote>> = {};
function getQuote(c?: string, item = "") {
  const k = (c || "?") + item;
  cache[k] ??= fetch(`/api/quote${c ? `?c=${c}${item}` : ""}`).then((r) => r.json()).catch(() => ({ currency: "usd", amount: 0, klarna: false, pk: "", country: c || "" }));
  return cache[k];
}
export function useQuote() {
  const r = useRegion();
  const start = useContext(Ctx);
  const [q, setQ] = useState<Quote | null>(start.quote);
  useEffect(() => { let on = true; if (start.quote) cache[start.region] ??= Promise.resolve(start.quote); getQuote(r).then((x) => on && setQ(x)); return () => { on = false; }; }, [r, start]);
  return q;
}
// The quote for one model with its options. The shop's own quote covers every model at the shop price.
export function useItemQuote(slug: string, p: Priced) {
  const q = useQuote();
  const [got, setGot] = useState<{ k: string; q: Quote } | null>(null);
  const plain = !p.own && p.cents.length === 1;
  const item = `&${new URLSearchParams({ model: slug, build: p.build })}`;
  const k = q ? q.country + item : "";
  const r = useRegion();
  const need = !plain && !!q?.amount && q.currency !== "usd";
  useEffect(() => {
    if (!need) return;
    let on = true;
    getQuote(r, item).then((x) => on && x.amount && setGot({ k: x.country + item, q: x }));
    return () => { on = false; };
  }, [need, r, item]);
  if (plain || !q) return q;
  if (got && got.k === k && got.q.currency === q.currency) return got.q;
  // Worked out here at once. The monthly plan follows from the server.
  return { ...q, amount: p.cents.reduce((a, c) => a + local(q, c), 0), klarna: false, pk: "", month: 0, monthly: "", home: "" };
}
export function fmt(q: Quote | null, usd?: string) {
  if (!q || !q.amount || q.currency === "usd") return usd || "";
  return money(q, q.amount);
}

type StripeJs = { elements: (o?: object) => { create: (t: string, o: object) => { mount: (el: HTMLElement) => void; destroy: () => void } } };
function stripeJs(): Promise<((pk: string, o?: object) => StripeJs) | null> {
  const w = window as unknown as { Stripe?: (pk: string, o?: object) => StripeJs };
  if (w.Stripe) return Promise.resolve(w.Stripe);
  return new Promise((res) => {
    let s = document.querySelector<HTMLScriptElement>("script[data-stripe]");
    if (!s) { s = document.createElement("script"); s.src = "https://js.stripe.com/v3/"; s.async = true; s.dataset.stripe = "1"; document.head.appendChild(s); }
    s.addEventListener("load", () => res(w.Stripe ?? null), { once: true });
    s.addEventListener("error", () => res(null), { once: true });
  });
}

// Official Stripe/Klarna monthly-payment message. Renders nothing where Klarna isn't offered.
function KlarnaMsg({ q, size }: { q: Quote; size: number }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let el: { destroy: () => void } | null = null, dead = false;
    stripeJs().then((S) => {
      if (dead || !S || !box.current) return;
      const m = S(q.pk, { locale: (REGIONS[q.country]?.locale || "en").slice(0, 2) }).elements({ appearance: { variables: { fontFamily: "Inter, system-ui, sans-serif", fontSizeBase: `${size}px`, colorText: "#111111" } } })
        .create("paymentMethodMessaging", { amount: q.amount, currency: q.currency.toUpperCase(), countryCode: q.country, paymentMethodTypes: ["klarna"] });
      m.mount(box.current); el = m;
    });
    return () => { dead = true; el?.destroy(); };
  }, [q, size]);
  return <div ref={box} className="kl-m" />;
}

// Price tag: in Klarna regions the monthly price leads and the full local price follows.
export function Price({ slug, item, className, size = 15, klarna }: { slug: string; item: Priced; className?: string; size?: number; klarna?: boolean | "tile" }) {
  const q = useItemQuote(slug, item);
  const usd = item.usd;
  const foreign = !!q?.amount && q.currency !== "usd";
  const was = !item.deal ? "" : foreign ? money(q!, q!.amount + local(q!, item.deal[0]) - local(q!, item.deal[1])) : dollars(item.total + item.deal[0] - item.deal[1]);
  const now = was ? <span className="was"><s>{was}</s> <b>{fmt(q, usd)}</b></span> : fmt(q, usd);
  // Cards: the monthly figure as plain text, full price under it. Klarna's terms show on the model page.
  const lead = q?.month ? `From ${money(q, q.month)}/mo` : q?.monthly;
  if (klarna === "tile" && lead) return (
    <div className={`kl ${className || ""}`}>
      <p className="kl-t">{lead}</p>
      <p className="kl-p">{now}</p>
    </div>
  );
  if (klarna === true && q && q.pk && q.amount) return (
    <div className={`kl ${className || ""}`}>
      <KlarnaMsg q={q} size={size} />
      <p className="kl-p">{now}</p>
    </div>
  );
  // EU picked where Klarna uses a local currency: the plan in euros. The Payment plan button opens it.
  if (klarna === true && q?.home && q.month && REGIONS[q.home]) return (
    <div className={`kl ${className || ""}`}>
      <p className="kl-t">From {money(q, q.month)}/mo</p>
      <p className="kl-p">{now}</p>
    </div>
  );
  return <p className={className}>{now}</p>;
}

// "Confirm your location" prompt, shown once to shoppers from a region with its own currency.
export function RegionPop({ raised }: { raised?: boolean }) {
  const [det, setDet] = useState<string | null>(null);
  const [on, setOn] = useState(false);
  const cur = useRegion();
  useEffect(() => {
    const open = (d: string) => { (window as unknown as { __eveRg?: boolean }).__eveRg = true; setDet(d); setTimeout(() => setOn(true), 30); };
    const h = () => getQuote().then((q) => open(q.detected && REGIONS[q.detected] ? q.detected : "US"));
    window.addEventListener("eve-region", h);
    if (!saved()) getQuote().then((q) => {
      const d = q.detected && REGIONS[q.detected] ? q.detected : "US";
      // Show their own currency and Klarna right away; the prompt just confirms it.
      if (LOCAL.has(d)) { setRegion(d, false); open(d); } else setRegion(d);
    });
    return () => window.removeEventListener("eve-region", h);
  }, []);
  if (!det) return null;
  const close = () => { setOn(false); setTimeout(() => { setDet(null); (window as unknown as { __eveRg?: boolean }).__eveRg = false; window.dispatchEvent(new Event("eve-region-done")); }, 350); };
  const pick = (r: string) => { setRegion(r); close(); };
  // EU shoppers choose between euros (EU) and their own country; everyone else between the US and their country.
  const opts = det === "US" ? ["US"] : [EU.has(det) ? "EU" : "US", det];
  return (
    <div className={`rg${on ? " in" : ""}${raised ? " up" : ""}`} role="dialog" aria-label="Confirm your location">
      <button type="button" className="rg-x" onClick={() => { if (!saved()) setRegion(det); close(); }} aria-label="Close">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      <p className="ck-h">Confirm your location</p>
      <p className="ck-b">Select your region to see prices and payment options for your location.</p>
      <div className="rg-a">
        {opts.map((r) => <button key={r} type="button" className={r === cur ? "on" : ""} onClick={() => pick(r)}>{REGIONS[r].name}</button>)}
      </div>
    </div>
  );
}

export function RegionLink() {
  const r = useRegion();
  return <button type="button" className="foot-rg" onClick={() => window.dispatchEvent(new Event("eve-region"))}>{REGIONS[r]?.name || "United States"}</button>;
}
