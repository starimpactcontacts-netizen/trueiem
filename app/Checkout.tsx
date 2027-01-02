"use client";
import { showBuild } from "@/lib/pricing";
import { useEffect, useRef, useState } from "react";
import CreatorCode from "./CreatorCode";
import { getBy } from "@/lib/by";
import Logo from "./Logo";
import { COUNTRIES } from "@/lib/countries";
import { REGIONS } from "@/lib/regions";
import type { Option } from "@/lib/content";
import { track } from "@/lib/track";
import { isAdult, setAdult } from "@/lib/adult";

// Checkout on Eveholm's own page. Stripe supplies only the secure input fields and takes the payment.
// If those can't load for any reason, the shopper is sent to Stripe's hosted page instead, so a sale is never blocked.

type Way = "sea" | "air";
// The open payment, as our server describes it. Prices only ever come from there.
type Order = { build?: string; secret: string; status: string; currency: string; total: number; price: number; sea: number | null; air: number | null; delivery: Way; pk?: string; full?: number | null; deposit?: number | null };
type Err = { message?: string };
type El = { mount: (el: HTMLElement) => void; on: (e: string, f: (ev: never) => void) => void };
type Elements = { create: (type: string, o: object) => El; submit: () => Promise<{ error?: Err }>; fetchUpdates: () => Promise<unknown> };
type StripeObj = { elements: (o: object) => Elements; confirmPayment: (o: object) => Promise<{ error?: Err }> };
type StripeNew = (pk: string, o?: object) => StripeObj;
type Express = {
  resolve: (o?: object) => void; reject: () => void; paymentFailed: (o?: object) => void; shippingRate?: { id: string };
  billingDetails?: { email?: string; phone?: string; name?: string };
  shippingAddress?: { name: string; address: Record<string, string | null> };
};

const WAYS = { sea: ["Sea freight", "3-4 weeks"], air: ["Air freight", "2-3 weeks"] } as const;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const SRC = "https://js.stripe.com/endive/stripe.js";
const STORE = "eve_checkout";
const MAX_AGE = 2 * 3600 * 1000;
type Saved = { q: string; secret: string; pk: string; t: number };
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

// The link to pay the rest of a reservation, once it is paid, refunded, or can't be read right now.
export function Closed({ gone }: { gone: boolean }) {
  return (
    <main className="cko">
      <section className="thanks">
        <h1>{gone ? "This reservation is closed." : "We couldn't open your reservation."}</h1>
        <p>{gone ? "It's already paid or was refunded. If that doesn't sound right, email" : "Please try the link again in a minute. If it still doesn't open, email"} <a href="mailto:hello@eveholm.com">hello@eveholm.com</a>.</p>
        <a href="/#track" className="pdp-btn thanks-btn">Track your order</a>
      </section>
    </main>
  );
}

type Props = { options?: Option[]; reserve?: boolean; reserved?: string; home: string; slug: string; name: string; build: string; photo: string; billing: string; delivery: "sea" | "air"; plan: boolean; month: { sea: string; air: string } | null; later: boolean; airOk: boolean; swap: { where: string; sea: string; air: string } | null; eu: boolean; country: string; failed: boolean; code?: string };

export default function Checkout({ slug, name, build, photo, billing, delivery, plan, month, later, airOk, swap, eu, country, home, failed, code, reserve, reserved, options }: Props) {
  const express = useRef<HTMLDivElement>(null), address = useRef<HTMLDivElement>(null), payment = useRef<HTMLDivElement>(null);
  const stripe = useRef<StripeObj | null>(null), elements = useRef<Elements | null>(null);
  const [ses, setSes] = useState<Order | null>(null);
  const now = useRef<Order | null>(null);
  const [ready, setReady] = useState(false);
  const [wallets, setWallets] = useState(false);
  const [email, setEmail] = useState("");
  const [mailErr, setMailErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(failed ? "The payment wasn't completed and nothing was charged. You can try again or pick another way to pay." : "");
  const started = useRef(false);
  const pay = reserve ? "reserve" : reserved ? "balance" : plan ? "plan" : "card";

  const money = (n: number, cur = ses?.currency || "usd") => new Intl.NumberFormat(REGIONS[country]?.locale || "en", { style: "currency", currency: cur.toUpperCase(), minimumFractionDigits: n % 100 ? 2 : 0, maximumFractionDigits: n % 100 ? 2 : 0 }).format(n / 100);
  const show = (o: Order) => { now.current = o; setSes(o); };
  const back = () => `${window.location.origin}/shop/thanks`;
  const api = (body: object) => fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ adult: true, ...body }) }).then((r) => r.json());

  // Saves the delivery and email on the payment, and brings the form in line with the new total.
  async function save(next: { delivery?: Way; email?: string; creator?: string; build?: string }) {
    const o = await api({ secret: now.current?.secret, ...next }) as Order & { error?: string };
    if (!o.secret) throw new Error(o.error || "update");
    const moved = o.total !== now.current?.total;
    show(o);
    if (moved) await elements.current?.fetchUpdates();
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (!reserved && !isAdult()) { window.location.replace(`/shop/${slug}`); return; }

    if (reserved) setAdult(); // Confirmed when they reserved.
    const about = { model: slug, pay };
    track("pageview");
    track("checkout_open", about);
    const by = reserved ? "" : getBy();
    const q = new URLSearchParams({ ...(by ? { by } : {}), ...(reserve ? { reserve: "1" } : {}), ...(reserved ? { reserved } : {}), model: slug, build, delivery, country, ...(plan ? { plan: "1" } : {}), ...(eu ? { eu: "1" } : {}), ...(code ? { code } : {}) }).toString();
    const post = (page: boolean) => api({ slug, build, plan, delivery, country, page, ...(by ? { creator: by } : {}), ...(reserve ? { reserve: true } : {}), ...(reserved ? { reserved } : {}), ...(code ? { code } : {}) });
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
        const [S, j] = await Promise.all([loadStripe(), !fresh && old ? api({ secret: old.secret }) : post(true)]);
        if (over) return;
        if (!fresh && old) {
          if (j.status === "succeeded" || j.status === "processing") { over = true; clearTimeout(slow); write(null); window.location.replace(`/shop/thanks?s=${encodeURIComponent(old.secret)}`); return; }
          if (j.status !== "requires_payment_method" && j.status !== "requires_confirmation") return open(true);
          j.pk = old.pk;
        }
        if (!j.secret || !j.pk) {
          if (j.url) { over = true; clearTimeout(slow); window.location.replace(j.url); return; }
          throw new Error(j.error || "payment");
        }
        if (fresh) write({ q, secret: j.secret, pk: j.pk, t: Date.now() });
        const st = S(j.pk, { locale: "en" });
        const el = st.elements({ clientSecret: j.secret, appearance, loader: "auto" });
        stripe.current = st; elements.current = el;
        show(j);

        if (!plan) {
          const ex = el.create("expressCheckout", { buttonHeight: 50, buttonTheme: { applePay: "black", googlePay: "black" }, layout: { maxColumns: 2, maxRows: 1, overflow: "auto" }, paymentMethods: { klarna: "never", link: "never", amazonPay: "never", paypal: "never" } });
          ex.on("ready", (e: { availablePaymentMethods?: object }) => setWallets(!!e.availablePaymentMethods));
          ex.on("click", (e: Express) => {
            const o = now.current!;
            const ways = (["sea", "air"] as const).filter((w) => o[w] !== null).sort((a) => (a === o.delivery ? -1 : 1));
            if (reserve) return e.resolve({ emailRequired: true });
            e.resolve({ emailRequired: true, phoneNumberRequired: true, shippingAddressRequired: true, allowedShippingCountries: COUNTRIES, shippingRates: ways.map((w) => ({ id: w, displayName: WAYS[w].join(", "), amount: o[w] })) });
          });
          if (!reserve) ex.on("shippingaddresschange", (e: Express) => e.resolve());
          if (!reserve) ex.on("shippingratechange", async (e: Express) => {
            try { await save({ delivery: e.shippingRate?.id === "air" ? "air" : "sea" }); e.resolve(); } catch { e.reject(); }
          });
          ex.on("confirm", async (e: Express) => {
            setErr("");
            const b = e.billingDetails, a = e.shippingAddress;
            try {
              track("pay_click", { model: slug, pay: "wallet" });
              await save({ email: b?.email, ...(now.current && !reserve ? { delivery: now.current.delivery } : {}) });
              const r = await st.confirmPayment({ elements: el, confirmParams: { return_url: back(), ...(a ? { shipping: { name: a.name, phone: b?.phone, address: Object.fromEntries(Object.entries(a.address).filter(([, v]) => v)) } } : {}) } });
              if (r.error) setErr(r.error.message || "The payment didn't go through. Please try again.");
            } catch { e.paymentFailed(); setErr("Something went wrong and the payment didn't go through. Please try again."); }
          });
          ex.mount(express.current!);
        }
        const ad = reserve ? null : el.create("address", { mode: "shipping", allowedCountries: COUNTRIES, ...(COUNTRIES.includes(home) ? { defaultValues: { address: { country: home } } } : {}), fields: { phone: "always" }, validation: { phone: { required: "always" } } });
        ad?.mount(address.current!);
        const card = el.create("payment", { layout: { type: "accordion", radios: "always", spacedAccordionItems: false, defaultCollapsed: false }, paymentMethodOrder: ["card", "klarna"], wallets: { applePay: "never", googlePay: "never", link: "never" }, terms: { card: "never" }, fields: { billingDetails: { email: "never" } } });
        card.on("ready", () => { over = true; clearTimeout(slow); setReady(true); track("checkout_ready", about); });
        card.on("loaderror", (e: { error?: { message?: string } }) => { console.error("checkout fields", e?.error?.message); clearTimeout(slow); hosted(); });
        card.mount(payment.current!);
      };
      await open(!reuse);
    })().catch((e) => { console.error("checkout", e?.message); clearTimeout(slow); hosted(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function checkMail() {
    const v = email.trim();
    setMailErr(!v ? "Enter your email." : EMAIL.test(v) ? "" : "Enter a valid email address.");
    return EMAIL.test(v);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const st = stripe.current, el = elements.current;
    if (!st || !el || busy) return;
    setBusy(true); setErr("");
    try {
      const mail = checkMail();
      const v = await el.submit();
      if (!mail || v.error) {
        if (!mail) document.getElementById("cko-email")?.focus();
        setErr("Please check the fields marked above."); setBusy(false); return;
      }
      track("pay_click", { model: slug, pay });
      await save({ email: email.trim() });
      // Goes on to the thank-you page by itself; it only comes back here if the payment failed.
      const r = await st.confirmPayment({ elements: el, confirmParams: { return_url: back(), payment_method_data: { billing_details: { email: email.trim() } } } });
      setErr(r.error?.message || "The payment didn't go through. Please try again."); setBusy(false);
    } catch { setErr("Something went wrong and the payment didn't go through. Please try again."); setBusy(false); }
  }

  async function pick(w: Way) {
    if (w === ses?.delivery) return;
    setBusy(true); setErr("");
    try { await save({ delivery: w }); } catch { setErr("We couldn't change the delivery. Please try again."); }
    setBusy(false);
  }

  // Paying the rest of a reservation: the options can still be changed.
  const made = ses?.build ?? build, parts = made.split(", ");
  const at = (options || []).map((o) => Math.max(0, o.choices.findIndex((c) => c.add && parts.includes(c.add))));
  async function choose(i: number, j: number) {
    if (at[i] === j || busy) return;
    const adds = options!.flatMap((o) => o.choices.flatMap((c) => (c.add ? [c.add] : [])));
    const next = [...parts.filter((x) => x && !adds.includes(x)), ...options!.flatMap((o, n) => o.choices[n === i ? j : at[n]]?.add || [])].join(", ");
    setBusy(true); setErr("");
    try { await save({ build: next }); } catch { setErr("We couldn't change the options. Please try again."); }
    setBusy(false);
  }

  const air = (ses?.delivery ?? delivery) === "air";
  const ship = ses ? ses.total - ses.price : 0;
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
            <div><p className="cko-n">{name}</p><p>{showBuild(made)}</p></div>
            <p className="cko-n">{ses ? money(ses.full || ses.price) : ""}</p>
          </div>
          <dl>
            {!!ses?.deposit && <div><dt>Already paid</dt><dd>−{money(ses.deposit)}</dd></div>}
            {reserve ? <div><dt>Left to pay later</dt><dd>{ses?.full ? money(ses.full - ses.total) : ""}</dd></div> : <div><dt>Delivery</dt><dd>{ses ? (ship ? money(ship) : "Free") : ""}</dd></div>}
            <div className="cko-tot"><dt>{reserve ? "Pay today" : "Total"}</dt><dd>{ses ? money(ses.total) : ""}</dd></div>
          </dl>
          <ul>
            <li>Card statement shows only {billing}</li>
            <li>{reserve ? "Pay the rest whenever you're ready" : "One plain, unmarked box"}</li>
            <li>{reserve ? "Refundable until you pay the rest" : "14-day returns"}</li>
          </ul>
        </aside>
        <form className="cko-f" onSubmit={submit} noValidate>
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
          {reserved && ses && !!options?.length && (
            <section>
              <h2>Your options</h2>
              {options.map((o, i) => {
                const on = o.choices[at[i]];
                return (
                  <div key={o.title} className="opt">
                    <p className="opt-h" id={`cko-opt-${i}`}><span>{o.title}</span>{on?.add && on.usd && ses.currency === "usd" ? <span>+{money(on.usd * 100)}</span> : null}</p>
                    <div className="pdp-opts" role="radiogroup" aria-labelledby={`cko-opt-${i}`}>
                      {o.choices.map((c, j) => (
                        <button key={c.label} type="button" role="radio" aria-checked={c === on} className={c === on ? "on" : ""} disabled={busy} onClick={() => choose(i, j)}>
                          {c.iris && <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><circle cx="8" cy="8" r="7.5" fill={c.iris} /><ellipse cx="8" cy="8" rx={c.slit ? 1.3 : 3} ry={c.slit ? 5.6 : 3} fill="#111" /></svg>}{c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </section>
          )}
          <div className={wallets ? "cko-ex" : "cko-ex off"}><div ref={express} /><small>By paying you confirm you are 18 or older and agree to our <a href="/terms" target="_blank">terms of sale</a>. See our <a href="/privacy" target="_blank">privacy policy</a>.</small><p>Or pay another way</p></div>
          <section>
            <h2>Contact</h2>
            <input id="cko-email" className={mailErr ? "bad" : ""} type="email" autoComplete="email" inputMode="email" placeholder="Email" aria-label="Email" aria-invalid={!!mailErr} value={email} onChange={(e) => { setEmail(e.target.value); setMailErr(""); }} onBlur={() => { if (email.trim() && checkMail()) save({ email: email.trim() }).catch(() => {}); }} />
            {mailErr && <p className="cko-e" role="alert">{mailErr}</p>}
          </section>
          {!reserve && <section>
            <h2>Where should we send it?</h2>
            <div ref={address} className={ready ? "" : "cko-wait"} />
          </section>}
          {ses && !reserve && (
            <section>
              <h2>Delivery</h2>
              <div className="ship" role="radiogroup" aria-label="Delivery">
                {(["sea", "air"] as const).filter((w) => ses[w] !== null && (airOk || w === "sea")).sort((a, b) => ses[a]! - ses[b]!).map((w) => (
                  <button key={w} type="button" role="radio" aria-checked={w === ses.delivery} className={w === ses.delivery ? "on" : ""} disabled={busy} onClick={() => pick(w)}><span>{WAYS[w][0]}<small>{WAYS[w][1].replace("-", "–")}</small></span><span>{ses[w] ? money(ses[w]!) : "Free"}</span></button>
                ))}
                <p>Customized orders can take longer than stated due to production time.</p>
              </div>
            </section>
          )}
          <section>
            <h2>{later ? "Pay in 30 days" : plan ? "Payment plan" : "Payment"}</h2>
            <div ref={payment} className={ready ? "" : "cko-wait"} />
          </section>
          {!reserved && <CreatorCode onChange={(creator) => { if (now.current) save({ creator }).catch(() => setErr("We couldn't save the creator code. Please try again.")); }} />}
          {err && <p className="cko-e cko-err" role="alert">{err}</p>}
          <p className="cko-note cko-agree">By paying you confirm you are 18 or older and agree to our <a href="/terms" target="_blank">terms of sale</a>. See how we handle your data in our <a href="/privacy" target="_blank">privacy policy</a>.</p>
          <button className="pdp-btn cko-pay" disabled={!ready || busy}>{busy ? (plan ? "Opening Klarna…" : "Processing…") : plan && ready ? "Continue to Klarna" : ses && ready ? `${reserve ? "Reserve for" : "Pay"} ${money(ses.total)}` : "Loading secure payment…"}</button>
          <p className="cko-note">{plan ? "Klarna decides who is approved and shows the exact cost and terms before you agree to anything." : "Payments are processed securely by Stripe. We never see your card number."}</p>
          <p className="cko-note">Questions? <a href="mailto:hello@eveholm.com">hello@eveholm.com</a></p>
        </form>
      </div>
    </main>
  );
}
