"use client";
import { useEffect, useRef, useState } from "react";

// Shopper region: picks the currency (and Klarna) shown across the shop. Saved on this device only.
export const REGIONS: Record<string, { name: string; locale: string }> = {
  US: { name: "United States", locale: "en-US" }, EU: { name: "EU", locale: "en-IE" }, CA: { name: "Canada", locale: "en-CA" }, AU: { name: "Australia", locale: "en-AU" }, NZ: { name: "New Zealand", locale: "en-NZ" },
  GB: { name: "United Kingdom", locale: "en-GB" }, IE: { name: "Ireland", locale: "en-IE" }, DE: { name: "Germany", locale: "de-DE" }, FR: { name: "France", locale: "fr-FR" },
  NL: { name: "Netherlands", locale: "nl-NL" }, BE: { name: "Belgium", locale: "nl-BE" }, LU: { name: "Luxembourg", locale: "fr-LU" }, AT: { name: "Austria", locale: "de-AT" },
  CH: { name: "Switzerland", locale: "de-CH" }, NO: { name: "Norway", locale: "nb-NO" }, SE: { name: "Sweden", locale: "sv-SE" }, DK: { name: "Denmark", locale: "da-DK" },
  FI: { name: "Finland", locale: "fi-FI" }, ES: { name: "Spain", locale: "es-ES" }, PT: { name: "Portugal", locale: "pt-PT" }, IT: { name: "Italy", locale: "it-IT" },
  PL: { name: "Poland", locale: "pl-PL" }, CZ: { name: "Czechia", locale: "cs-CZ" },
  GR: { name: "Greece", locale: "el-GR" }, RO: { name: "Romania", locale: "ro-RO" }, HU: { name: "Hungary", locale: "hu-HU" }, BG: { name: "Bulgaria", locale: "bg-BG" },
  HR: { name: "Croatia", locale: "hr-HR" }, SK: { name: "Slovakia", locale: "sk-SK" }, SI: { name: "Slovenia", locale: "sl-SI" }, LT: { name: "Lithuania", locale: "lt-LT" },
  LV: { name: "Latvia", locale: "lv-LV" }, EE: { name: "Estonia", locale: "et-EE" }, CY: { name: "Cyprus", locale: "el-CY" }, MT: { name: "Malta", locale: "en-MT" },
};
const EU = new Set(["IE", "DE", "FR", "NL", "BE", "LU", "AT", "FI", "ES", "PT", "IT", "SE", "DK", "PL", "CZ", "GR", "RO", "HU", "BG", "HR", "SK", "SI", "LT", "LV", "EE", "CY", "MT"]);
const LOCAL = new Set([...EU, "GB", "CH", "NO"]);

export type Quote = { currency: string; amount: number; klarna: boolean; pk: string; country: string; detected?: string; monthly?: string; air?: number; month?: number; home?: string };

let region: string | null = null;
const subs = new Set<(r: string) => void>();
function saved() { try { const r = localStorage.getItem("eve_region"); return r && REGIONS[r] ? r : null; } catch { return null; } }
export function setRegion(r: string, save = true) {
  region = r;
  if (save) try { localStorage.setItem("eve_region", r); } catch {}
  subs.forEach((f) => f(r));
}
export function useRegion() {
  const [r, setR] = useState<string>("US");
  useEffect(() => { setR(region ?? saved() ?? "US"); subs.add(setR); return () => { subs.delete(setR); }; }, []);
  return r;
}

const cache: Record<string, Promise<Quote>> = {};
function getQuote(c?: string) {
  const k = c || "?";
  cache[k] ??= fetch(`/api/quote${c ? `?c=${c}` : ""}`).then((r) => r.json()).catch(() => ({ currency: "usd", amount: 0, klarna: false, pk: "", country: c || "" }));
  return cache[k];
}
export function useQuote() {
  const r = useRegion();
  const [q, setQ] = useState<Quote | null>(null);
  useEffect(() => { let on = true; getQuote(r).then((x) => on && setQ(x)); return () => { on = false; }; }, [r]);
  return q;
}
export function fmt(q: Quote | null, usd?: string) {
  if (!q || !q.amount || q.currency === "usd") return usd || "";
  return money(q, q.amount);
}
export function money(q: Quote, minor: number) {
  return new Intl.NumberFormat(REGIONS[q.country]?.locale || "en", { style: "currency", currency: q.currency.toUpperCase(), maximumFractionDigits: 0 }).format(Math.ceil(minor / 100));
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
export function Price({ usd, className, size = 15, klarna }: { usd: string; className?: string; size?: number; klarna?: boolean | "tile" }) {
  const q = useQuote();
  const local = fmt(q, usd);
  // Cards: the monthly figure as plain text, full price under it. Klarna's terms show on the model page.
  const lead = q?.month ? `From ${money(q, q.month)}/mo` : q?.monthly;
  if (klarna === "tile" && lead) return (
    <div className={`kl ${className || ""}`}>
      <p className="kl-t">{lead}</p>
      <p className="kl-p">{local}</p>
    </div>
  );
  if (klarna === true && q && q.pk && q.amount) return (
    <div className={`kl ${className || ""}`}>
      <KlarnaMsg q={q} size={size} />
      <p className="kl-p">{local}</p>
    </div>
  );
  // Paying in euros where Klarna only works in the local currency: point to the region that has it.
  if (klarna === true && q?.home && q.month && REGIONS[q.home]) return (
    <div className={`kl ${className || ""}`}>
      <p className="kl-t">From {money(q, q.month)}/mo</p>
      <p className="kl-p">{local}</p>
      <button type="button" className="kl-sw" onClick={() => setRegion(q.home!)}>To pay monthly, switch to {REGIONS[q.home].name}</button>
    </div>
  );
  return <p className={className}>{local}</p>;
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
