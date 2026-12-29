"use client";
import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import { REGIONS } from "@/lib/regions";
import { track } from "@/lib/track";

// Checkout on Eveholm's own page. Stripe supplies only the secure input fields and takes the payment.
// If those can't load for any reason, the shopper is sent to Stripe's hosted page instead, so a sale is never blocked.

type Amount = { minorUnitsAmount: number };
type Session = {
  id: string; currency: string; status: { type: string };
  total: { total: Amount; subtotal: Amount; shippingRate: Amount };
  shipping: { shippingOption: { id: string } } | null;
  shippingOptions: (Amount & { id: string; displayName: string | null })[];
};
type Result = { type: "success"; session: Session } | { type: "error"; error: { message: string } };
type El = { mount: (el: HTMLElement) => void; on: (e: string, f: (ev: never) => void) => void };
type Actions = {
  getSession: () => Session;
  updateEmail: (e: string) => Promise<Result>;
  updateShippingOption: (id: string) => Promise<Result>;
  validateElements: () => Promise<{ type: "success" } | { type: "error"; error: { message: string } }>;
  confirm: (o: object) => Promise<Result>;
};
type Sdk = {
  on: (e: "change", f: (s: Session) => void) => void;
  loadActions: () => Promise<{ type: "success"; actions: Actions } | { type: "error"; error: { message: string } }>;
  createPaymentElement: (o: object) => El;
  createShippingAddressElement: (o: object) => El;
  createExpressCheckoutElement: (o: object) => El;
};
type StripeNew = (pk: string, o?: object) => { initCheckoutElementsSdk: (o: object) => Sdk };

const SRC = "https://js.stripe.com/endive/stripe.js";
const STORE = "eve_checkout";
const MAX_AGE = 2 * 3600 * 1000;
type Saved = { q: string; cs: string; pk: string; t: number };
const read = (): Saved | null => { try { return JSON.parse(sessionStorage.getItem(STORE) || "null"); } catch { return null; } };
const write = (s: Saved | null) => { try { if (s) sessionStorage.setItem(STORE, JSON.stringify(s)); else sessionStorage.removeItem(STORE); } catch {} };

function loadStripe(): Promise<StripeNew> {
  const w = window as unknown as { Stripe?: StripeNew };
  return new Promise((res, rej) => {
    if (w.Stripe) return res(w.Stripe);
    const s = document.createElement("script");
    s.src = SRC; s.async = true;
    s.onload = () => (w.Stripe ? res(w.Stripe) : rej(new Error("stripe")));
    s.onerror = () => rej(new Error("stripe"));
    document.head.appendChild(s);
  });
}

const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif';
const appearance = {
  theme: "stripe",
  labels: "floating",
  variables: { fontFamily: FONT, fontSizeBase: "16px", colorPrimary: "#111111", colorText: "#111111", colorTextSecondary: "#6b6b6b", colorTextPlaceholder: "#6b6b6b", colorBackground: "#ffffff", colorDanger: "#b3261e", borderRadius: "10px", gridRowSpacing: "10px", gridColumnSpacing: "10px", focusBoxShadow: "none", focusOutline: "none" },
  rules: {
    ".Input": { border: "1px solid #d9dbdf", boxShadow: "none" },
    ".Input:focus": { border: "1px solid #111111", boxShadow: "none" },
    ".Input--invalid": { border: "1px solid #b3261e", boxShadow: "none" },
    ".Label--resting": { color: "#6b6b6b" },
    ".AccordionItem": { border: "1px solid #d9dbdf", boxShadow: "none" },
    ".AccordionItem--selected": { color: "#111111" },
  },
};

export const Back = () => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M20 12H4M10 6l-6 6 6 6" /></svg>;
export const Lock = () => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><rect x="5" y="10.5" width="14" height="9.5" rx="1.5" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></svg>;

// Back from Klarna or a bank without paying: reopen the checkout they were on.
export function Resume() {
  useEffect(() => { const s = read(); window.location.replace(s ? `/checkout?${s.q}&failed=1` : "/#shop"); }, []);
  return <main className="cko" />;
}

type Props = { slug: string; name: string; build: string; photo: string; billing: string; delivery: "sea" | "air"; plan: boolean; month: { sea: string; air: string } | null; later: boolean; airOk: boolean; swap: { where: string; sea: string; air: string } | null; eu: boolean; country: string; failed: boolean };

export default function Checkout({ slug, name, build, photo, billing, delivery, plan, month, later, airOk, swap, eu, country, failed }: Props) {
  const express = useRef<HTMLDivElement>(null), address = useRef<HTMLDivElement>(null), payment = useRef<HTMLDivElement>(null);
  const actions = useRef<Actions | null>(null);
  const [ses, setSes] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [wallets, setWallets] = useState(false);
  const [email, setEmail] = useState("");
  const [mailErr, setMailErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(failed ? "The payment wasn't completed and nothing was charged. You can try again or pick another way to pay." : "");
  const started = useRef(false);

  const money = (n: number, cur = ses?.currency || "usd") => new Intl.NumberFormat(REGIONS[country]?.locale || "en", { style: "currency", currency: cur.toUpperCase(), minimumFractionDigits: n % 100 ? 2 : 0, maximumFractionDigits: n % 100 ? 2 : 0 }).format(n / 100);
  const done = (id: string) => { write(null); window.location.href = `/shop/thanks?s=${encodeURIComponent(id)}`; };

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    let adult = false;
    try { adult = sessionStorage.getItem("eve_adult") === "1"; } catch {}
    if (!adult) { window.location.replace(`/shop/${slug}`); return; }

    const about = { model: slug, pay: plan ? "plan" : "card" };
    track("pageview");
    track("checkout_open", about);
    const q = new URLSearchParams({ model: slug, build, delivery, country, ...(plan ? { plan: "1" } : {}), ...(eu ? { eu: "1" } : {}) }).toString();
    const post = (page: boolean) => fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, build, adult: true, plan, delivery, country, page }) }).then((r) => r.json());
    let over = false;
    const hosted = async () => {
      if (over) return;
      over = true; write(null);
      const j = await post(false).catch(() => null);
      track(j?.url ? "checkout_hosted" : "checkout_failed", about);
      if (j?.url) window.location.replace(j.url);
      else setErr(j?.error || "Checkout is unavailable right now. Try again shortly.");
    };
    const slow = setTimeout(hosted, 20000);

    (async () => {
      const old = read();
      const reuse = old && old.q === q && Date.now() - old.t < MAX_AGE;
      const open = async (fresh: boolean): Promise<void> => {
        const [S, j] = await Promise.all([loadStripe(), !fresh && old ? Promise.resolve({ cs: old.cs, pk: old.pk }) : post(true)]);
        if (over) return;
        if (!j.cs || !j.pk) {
          if (j.url) { over = true; clearTimeout(slow); window.location.replace(j.url); return; }
          throw new Error(j.error || "session");
        }
        const sdk = S(j.pk, { locale: "en" }).initCheckoutElementsSdk({ clientSecret: j.cs, elementsOptions: { appearance, loader: "auto" } });
        const r = await sdk.loadActions();
        if (over) return;
        const s = r.type === "success" ? r.actions.getSession() : null;
        if (r.type !== "success" || !s || s.status.type === "expired") { if (!fresh) return open(true); throw new Error("load"); }
        if (s.status.type === "complete") { over = true; clearTimeout(slow); done(s.id); return; }
        if (fresh) write({ q, cs: j.cs, pk: j.pk, t: Date.now() });
        actions.current = r.actions;
        setSes(s);
        sdk.on("change", setSes);

        if (!plan) {
          const ex = sdk.createExpressCheckoutElement({ buttonHeight: 50, buttonTheme: { applePay: "black", googlePay: "black" }, layout: { maxColumns: 2, maxRows: 1, overflow: "auto" }, paymentMethods: { klarna: "never", link: "never", amazonPay: "never", paypal: "never" } });
          ex.on("ready", (e: { availablePaymentMethods?: object }) => setWallets(!!e.availablePaymentMethods));
          ex.on("confirm", async (e: object) => {
            const c = await r.actions.confirm({ expressCheckoutConfirmEvent: e });
            if (c.type === "error") setErr(c.error.message); else done(c.session.id);
          });
          ex.mount(express.current!);
        }
        const ad = sdk.createShippingAddressElement({ fields: { phone: "always" } });
        ad.mount(address.current!);
        const pay = sdk.createPaymentElement({ layout: { type: "accordion", radios: "always", spacedAccordionItems: false, defaultCollapsed: false }, paymentMethodOrder: ["card", "klarna"], wallets: { applePay: "never", googlePay: "never", link: "never" }, terms: { card: "never" } });
        pay.on("ready", () => { over = true; clearTimeout(slow); setReady(true); track("checkout_ready", about); });
        pay.on("loaderror", (e: { error?: { message?: string } }) => { console.error("checkout fields", e?.error?.message); clearTimeout(slow); hosted(); });
        pay.mount(payment.current!);
      };
      await open(!reuse);
    })().catch((e) => { console.error("checkout", e?.message); clearTimeout(slow); hosted(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function checkMail() {
    const v = email.trim();
    if (!v) { setMailErr("Enter your email."); return false; }
    const r = await actions.current?.updateEmail(v);
    if (!r || r.type === "error") { setMailErr("Enter a valid email address."); return false; }
    setMailErr(""); return true;
  }

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    const a = actions.current;
    if (!a || busy) return;
    setBusy(true); setErr("");
    try {
      const mail = await checkMail();
      const v = await a.validateElements();
      if (!mail || v.type === "error") {
        if (!mail) document.getElementById("cko-email")?.focus();
        setErr("Please check the fields marked above."); setBusy(false); return;
      }
      track("pay_click", { model: slug, pay: plan ? "plan" : "card" });
      const r = await a.confirm({});
      if (r.type === "error") { setErr(r.error.message); setBusy(false); return; }
      done(r.session.id);
    } catch { setErr("Something went wrong and the payment didn't go through. Please try again."); setBusy(false); }
  }

  async function pick(id: string) {
    const r = await actions.current?.updateShippingOption(id);
    if (r?.type === "error") setErr(r.error.message);
  }

  const chosen = ses?.shipping?.shippingOption.id ?? ses?.shippingOptions[0]?.id;
  const air = /air/i.test(ses?.shippingOptions.find((o) => o.id === chosen)?.displayName || delivery);
  const ship = ses?.total.shippingRate.minorUnitsAmount ?? 0;
  return (
    <main className="cko">
      <header className="cko-top">
        <a href={`/shop/${slug}`} aria-label={`Back to ${name}`}><Back /></a>
        <a href="/" aria-label="Eveholm home"><Logo className="cko-logo" /></a>
        <span className="cko-safe"><Lock />Secure</span>
      </header>
      <div className="cko-g">
        <aside className="cko-sum" aria-label="Your order">
          <div className="cko-item">
            {photo && <img src={photo} alt={name} />}
            <div><p className="cko-n">{name}</p><p>{build}</p></div>
            <p className="cko-n">{ses ? money(ses.total.subtotal.minorUnitsAmount) : ""}</p>
          </div>
          <dl>
            <div><dt>Delivery</dt><dd>{ses ? (ship ? money(ship) : "Free") : ""}</dd></div>
            <div className="cko-tot"><dt>Total</dt><dd>{ses ? money(ses.total.total.minorUnitsAmount) : ""}</dd></div>
          </dl>
          <ul>
            <li>Card statement shows only {billing}</li>
            <li>One plain, unmarked box</li>
            <li>14-day returns</li>
          </ul>
        </aside>
        <form className="cko-f" onSubmit={pay} noValidate>
          {plan && (
            <div className="cko-kl">
              <span className="cko-k" aria-hidden><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M4.592 2v20H0V2h4.592zm11.46 0c0 4.194-1.583 8.105-4.415 11.068l-.278.283L17.702 22h-5.668l-6.893-9.4 1.779-1.332c2.858-2.14 4.535-5.378 4.637-8.924L11.562 2h4.49zM21.5 17a2.5 2.5 0 110 5 2.5 2.5 0 010-5z" /></svg></span>
              <div>
                <h1>{month ? `From ${air ? month.air : month.sea}/mo with Klarna` : later ? "Pay in 30 days with Klarna" : "Pay monthly with Klarna"}</h1>
                <p>{later ? "Enter your details here. You then approve it with Klarna." : "Enter your details here. You then pick your plan and approve it with Klarna."}</p>
                {swap && <p>{swap.where} {air ? swap.air : swap.sea}</p>}
              </div>
            </div>
          )}
          <div className={wallets ? "cko-ex" : "cko-ex off"}><div ref={express} /><small>By paying you confirm you are 18 or older and agree to our <a href="/terms" target="_blank">terms of sale</a>. See our <a href="/privacy" target="_blank">privacy policy</a>.</small><p>Or pay another way</p></div>
          <section>
            <h2>Contact</h2>
            <input id="cko-email" className={mailErr ? "bad" : ""} type="email" autoComplete="email" inputMode="email" placeholder="Email" aria-label="Email" aria-invalid={!!mailErr} value={email} onChange={(e) => { setEmail(e.target.value); setMailErr(""); }} onBlur={() => { if (email.trim()) checkMail(); }} />
            {mailErr && <p className="cko-e" role="alert">{mailErr}</p>}
          </section>
          <section>
            <h2>Where should we send it?</h2>
            <div ref={address} className={ready ? "" : "cko-wait"} />
          </section>
          {ses && ses.shippingOptions.length > 0 && (
            <section>
              <h2>Delivery</h2>
              <div className="ship" role="radiogroup" aria-label="Delivery">
                {ses.shippingOptions.filter((o) => airOk || !/air/i.test(o.displayName || "")).sort((a, b) => a.minorUnitsAmount - b.minorUnitsAmount).map((o) => {
                  const [t, d] = (o.displayName || "Delivery").split(", ");
                  return <button key={o.id} type="button" role="radio" aria-checked={o.id === chosen} className={o.id === chosen ? "on" : ""} disabled={busy} onClick={() => pick(o.id)}><span>{t}<small>{d?.replace("-", "–")}</small></span><span>{o.minorUnitsAmount ? money(o.minorUnitsAmount) : "Free"}</span></button>;
                })}
              </div>
            </section>
          )}
          <section>
            <h2>{later ? "Pay in 30 days" : plan ? "Payment plan" : "Payment"}</h2>
            <div ref={payment} className={ready ? "" : "cko-wait"} />
          </section>
          {err && <p className="cko-e cko-err" role="alert">{err}</p>}
          <p className="cko-note cko-agree">By paying you confirm you are 18 or older and agree to our <a href="/terms" target="_blank">terms of sale</a>. See how we handle your data in our <a href="/privacy" target="_blank">privacy policy</a>.</p>
          <button className="pdp-btn cko-pay" disabled={!ready || busy}>{busy ? (plan ? "Opening Klarna…" : "Processing…") : plan && ready ? "Continue to Klarna" : ses && ready ? `Pay ${money(ses.total.total.minorUnitsAmount)}` : "Loading secure payment…"}</button>
          <p className="cko-note">{plan ? "Klarna decides who is approved and shows the exact cost and terms before you agree to anything." : "Payments are processed securely by Stripe. We never see your card number."}</p>
          <p className="cko-note">Questions? <a href="mailto:hello@eveholm.com">hello@eveholm.com</a></p>
        </form>
      </div>
    </main>
  );
}
