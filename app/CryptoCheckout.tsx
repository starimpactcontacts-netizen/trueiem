"use client";
import { startTransition, useActionState, useEffect, useState } from "react";
import qrcode from "qrcode-generator";
import Logo from "./Logo";
import { Back, Lock } from "./Checkout";
import CreatorCode from "./CreatorCode";
import { cryptoOrder, type CryptoResult } from "./actions";
import { COUNTRY_NAMES } from "@/lib/countries";
import { track } from "@/lib/track";
import { isAdult } from "@/lib/adult";
import { bought } from "@/lib/bag";

// Crypto checkout on its own page: what to send and where is on screen at once, shipping details follow.
type Props = { slug: string; name: string; build: string; photo: string; delivery: "sea" | "air"; country: string; price: number; sea: number; coin: string; network: string; address: string };
type Order = Extract<CryptoResult, { ok: true }>;
type Kept = { slug: string; build: string; air: boolean; order: Order; t: number };

const AIR = 450; // USD, same as the eve_crypto_order function in the database.
const KEY = "eve_crypto";
const CENTS = "eve_cents"; // Kept for the visit, so a refresh never changes the amount someone already sent.
const NEED: Record<string, string> = { email: "a valid email", name: "full name", country: "country", line1: "address", postal_code: "postal code", city: "city" };
const DAY = 24 * 3600 * 1000;

function Copy({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return <button type="button" className="copy" aria-label={`Copy ${label}`} onClick={() => { navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); }); }}>{done ? "Copied" : "Copy"}</button>;
}

function Qr({ text }: { text: string }) {
  const q = qrcode(0, "M");
  q.addData(text); q.make();
  const n = q.getModuleCount();
  let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return <svg className="cko-qr" viewBox={`-2 -2 ${n + 4} ${n + 4}`} role="img" aria-label="QR code with the wallet address" shapeRendering="crispEdges"><rect x="-2" y="-2" width={n + 4} height={n + 4} fill="#fff" /><path d={d} fill="#111" /></svg>;
}

export default function CryptoCheckout({ slug, name, build, photo, delivery, country, price, sea, coin, network, address }: Props) {
  const [state, action, pending] = useActionState<CryptoResult | null, FormData>(cryptoOrder, null);
  const [air, setAir] = useState(delivery === "air");
  const [kept, setKept] = useState<Kept | null>(null);
  const [ok, setOk] = useState(false);
  const [cents, setCents] = useState(0);
  const [bad, setBad] = useState<string[]>([]);
  // Kept in state so a refused order doesn't empty the form.
  const [v, setV] = useState<Record<string, string>>({ country: COUNTRY_NAMES.some(([c]) => c === country) ? country : "" });
  const f = (k: string) => ({ name: k, value: v[k] || "", className: bad.includes(k) ? "bad" : undefined, "aria-invalid": bad.includes(k) || undefined, onChange: (e: { target: { value: string } }) => { setV((o) => ({ ...o, [k]: e.target.value })); setBad((b) => b.filter((x) => x !== k)); } });

  useEffect(() => {
    let n = 0;
    try { n = Number(sessionStorage.getItem(CENTS)); } catch {}
    if (!(n >= 1 && n <= 99)) n = 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % 99);
    try { sessionStorage.setItem(CENTS, String(n)); } catch {}
    setCents(n);
    try {
      // A refresh must not lose an order that is waiting for payment.
      const k = JSON.parse(sessionStorage.getItem(KEY) || "null") as Kept | null;
      if (k && k.slug === slug && k.build === build && Date.now() - k.t < DAY) { setKept(k); setAir(k.air); setOk(true); return; }
      if (!isAdult()) { window.location.replace(`/shop/${slug}`); return; }
    } catch {}
    setOk(true);
    track("pageview");
    track("checkout_open", { model: slug, pay: "crypto" });
  }, [slug, build]);

  useEffect(() => {
    if (!state?.ok) return;
    const k = { slug, build, air, order: state, t: Date.now() };
    try { sessionStorage.setItem(KEY, JSON.stringify(k)); sessionStorage.removeItem(CENTS); } catch {}
    setKept(k);
    bought();
    window.scrollTo(0, 0);
    track("crypto_reserved", { model: slug, ref: state.ref });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  // Sent by hand: a form action would reset the fields afterwards, which silently changed the chosen country.
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const form = e.currentTarget, data = new FormData(form);
    const miss = Object.keys(NEED).filter((k) => { const x = String(data.get(k) || "").trim(); return !x || (k === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x)) || (k === "name" && x.length < 2); });
    setBad(miss);
    if (miss.length) { (form.elements.namedItem(miss[0]) as HTMLElement | null)?.focus(); return; }
    startTransition(() => action(data));
  }

  const usdt = (n: number) => `${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })} ${coin}`;
  const ship = air ? AIR : sea;
  const order = kept?.order;
  const total = order ? order.amount : price + ship + cents / 100;
  const to = order?.address || address;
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
            <p className="cko-n">{usdt(price)}</p>
          </div>
          <dl>
            <div><dt>{air ? "Air freight, 2–3 weeks" : "Sea freight, 3–4 weeks"}</dt><dd>{ship ? usdt(ship) : "Free"}</dd></div>
            <div className="cko-tot"><dt>Total</dt><dd>{usdt(order || cents ? total : price + ship)}</dd></div>
          </dl>
          <ul>
            <li>Nothing on your bank or card statement from us</li>
            <li>One plain, unmarked box</li>
            <li>14-day returns</li>
          </ul>
        </aside>
        {!ok || !cents ? <div /> : (
          <div className="cko-f">
            <div className="cko-kl">
              <span className="cko-k dark" aria-hidden><Tether /></span>
              {order ? <div><h1>Order {order.ref} received</h1><p>Save this number to track it. We email you once your payment is confirmed, usually within 24 hours.</p></div>
                : <div><h1>Send {coin} to this address</h1><p>Pay from your wallet or exchange, then tell us below where to send your order.</p></div>}
            </div>
            <div className="cko-pays">
              <div className="cpay-row"><span><small>{order ? "Amount, if you haven't sent it yet" : "Send exactly"}</small><span className="cko-amt">{total.toLocaleString("en-US", { minimumFractionDigits: 2 })} {coin}</span></span><Copy text={total.toFixed(2)} label="amount" /></div>
              <div className="cpay-row"><span><small>Network</small>{order?.network || network}</span></div>
              <div className="cpay-row"><span className="cpay-addr"><small>Wallet address</small>{to}</span><Copy text={to} label="wallet address" /></div>
              <Qr text={to} />
            </div>
            <p className="cko-warn">The cents identify your order, so please don&apos;t round the amount. If your exchange takes a fee, add it on top. Only send {coin} on the {order?.network || network} network. Other coins or networks can&apos;t be recovered.</p>
            {!order && <form onSubmit={submit} noValidate>
              <input type="hidden" name="model" value={slug} />
              <input type="hidden" name="build" value={build} />
              <input type="hidden" name="delivery" value={air ? "air" : "sea"} />
              <input type="hidden" name="cents" value={cents} />
              <input type="hidden" name="adult" value="yes" />
              <section>
                <h2>Where should we send it?</h2>
                <div className="cko-in">
                  <input {...f("email")} type="email" placeholder="Email" aria-label="Email" autoComplete="email" />
                  <input {...f("name")} placeholder="Full name" aria-label="Full name" autoComplete="name" />
                  <select {...f("country")} aria-label="Country" autoComplete="country">
                    <option value="" disabled>Country</option>
                    {COUNTRY_NAMES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
                  </select>
                  <input {...f("line1")} placeholder="Address" aria-label="Address" autoComplete="address-line1" />
                  <input {...f("line2")} placeholder="Apartment, suite (optional)" aria-label="Apartment, suite (optional)" autoComplete="address-line2" />
                  <div className="cko-2">
                    <input {...f("postal_code")} placeholder="Postal code" aria-label="Postal code" autoComplete="postal-code" />
                    <input {...f("city")} placeholder="City" aria-label="City" autoComplete="address-level2" />
                  </div>
                  <input {...f("state")} placeholder="State or region (if you have one)" aria-label="State or region" autoComplete="address-level1" />
                  <input {...f("phone")} type="tel" placeholder="Phone (for the courier)" aria-label="Phone (for the courier)" autoComplete="tel" />
                </div>
              </section>
              <CreatorCode />
              {(bad.length > 0 || (state && !state.ok && !pending)) && <p className="cko-e cko-err" role="alert">{bad.length ? `Still needed: ${bad.map((k) => NEED[k]).join(", ")}.` : state && !state.ok ? state.msg : ""}</p>}
              <p className="cko-note cko-agree">By ordering you confirm you are 18 or older and agree to our <a href="/terms" target="_blank">terms of sale</a>. See how we handle your data in our <a href="/privacy" target="_blank">privacy policy</a>.</p>
              <button className="pdp-btn cko-pay" disabled={pending}>{pending ? "Confirming…" : "Confirm order"}</button>
              <p className="cko-note">You can confirm before or after you send the payment.</p>
            </form>}
            <p className="cko-note">Questions? <a href="mailto:hello@eveholm.com">hello@eveholm.com</a></p>
          </div>
        )}
      </div>
    </main>
  );
}

const Tether = () => <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M18.7538 10.5176c0 .6251-2.2379 1.1483-5.2381 1.2812l.0028.0007c-.0848.0064-.5233.0325-1.5012.0325-.7778 0-1.33-.0233-1.5237-.0325-3.0059-.1322-5.2495-.6555-5.2495-1.2819s2.2436-1.149 5.2495-1.2834v2.0442c.1965.0142.7594.0474 1.5372.0474.9334 0 1.4008-.0389 1.4849-.0466V9.2356c2.9994.1337 5.2381.657 5.2381 1.282zm5.19.5466L12.1248 22.389a.1803.1803 0 0 1-.2496 0L.0562 11.0635a.1781.1781 0 0 1-.0382-.2079l4.3762-9.1921a.1767.1767 0 0 1 .1626-.1026h14.8878a.1768.1768 0 0 1 .1612.1032l4.3762 9.1922a.1782.1782 0 0 1-.0382.2079zm-4.478-.4038c0-.8068-2.5515-1.4799-5.9473-1.6369V7.195h4.186V4.4055H6.3076V7.195h4.1852v1.8286c-3.4018.1562-5.9601.83-5.9601 1.6376 0 .8075 2.5583 1.4806 5.9601 1.6376v5.8618h3.025v-5.8639c3.394-.1563 5.948-.8295 5.948-1.6363z" /></svg>;
