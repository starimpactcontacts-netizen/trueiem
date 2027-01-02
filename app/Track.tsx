"use client";
import { showBuild } from "@/lib/pricing";
import { useActionState, useEffect, useMemo, useState } from "react";
import { trackOrder, type TrackResult } from "./actions";
import { track } from "@/lib/track";
import { MAP_W, MAP_H, MAP_DOTS, MAP_PINS } from "@/lib/worldmap";

const STEPS = ["Ordered", "Confirmed", "Shipped", "Delivered"];
const STATUS: Record<string, { h: string; step: number; s: string }> = {
  awaiting_payment: { h: "Awaiting payment", step: 0, s: "Your order is reserved. It is confirmed as soon as your payment arrives." },
  reserved: { h: "Reserved for you", step: 0, s: "Your spot and price are held. Pay the rest whenever you're ready." },
  paid: { h: "Preparing your order", step: 1, s: "Payment confirmed. Your order is being prepared for shipping." },
  shipped: { h: "On its way", step: 2, s: "Your order has shipped in one plain, unmarked box." },
  out_for_delivery: { h: "Out for delivery", step: 2.6, s: "Your order is with the local courier and arrives soon." },
  delivered: { h: "Delivered", step: 3, s: "Your order has been delivered. Enjoy." },
  cancelled: { h: "Cancelled", step: -1, s: "This order was cancelled. Contact us if this is unexpected." },
};
const fmt = (d?: string | null) => (d ? new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "");

function WorldMap({ pin, label }: { pin?: [number, number]; label?: string }) {
  const dots = useMemo(() => MAP_DOTS.split(" ").map((p) => p.split(",").map(Number) as [number, number]), []);
  return (
    <div className="tmap"><div style={{ position: "relative" }}>
      <svg viewBox={`-1 -1 ${MAP_W + 2} ${MAP_H + 2}`} preserveAspectRatio="xMidYMid meet" aria-hidden>
        {dots.map(([x, y], i) => {
          const near = pin && Math.hypot(x - pin[0], y - pin[1]) < 9;
          return <circle key={i} cx={x} cy={y} r={0.36} className={near ? "td near" : i % 41 === 0 ? "td tw" : "td"} style={i % 41 === 0 ? { animationDelay: `${(i % 23) * 0.37}s` } : undefined} />;
        })}
        {pin && (
          <g transform={`translate(${pin[0]} ${pin[1]})`}>
            <circle r="1" className="tp-ring" />
            <circle r="1" className="tp-ring tp-ring2" />
            <circle r="1.05" className="tp-dot" />
          </g>
        )}
      </svg>
      {!pin && <span className="tscan" aria-hidden />}
      {pin && label && <span className={`tlabel${pin[1] / MAP_H < 0.3 ? " below" : ""}`} style={{ left: `${((pin[0] + 1) / (MAP_W + 2)) * 100}%`, top: `${((pin[1] + 1) / (MAP_H + 2)) * 100}%` }}>{label}</span>}
    </div></div>
  );
}

function Copy({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return <button type="button" className="copy" onClick={() => navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); })}>{done ? "Copied" : "Copy"}</button>;
}

function Result({ o, again }: { o: Extract<TrackResult, { ok: true }>["order"]; again: () => void }) {
  const st = STATUS[o.status] || STATUS.paid;
  const [fill, setFill] = useState(0);
  useEffect(() => { const t = setTimeout(() => setFill(Math.max(0, st.step) / 3), 250); return () => clearTimeout(t); }, [st.step]);
  return (
    <div className="tres">
      <p className="tref">Order {o.ref}</p>
      <h3 className="th">{st.h}</h3>
      <p className="ts">{st.s}</p>
      {st.step >= 0 && (
        <div className="tprog">
          <div className="tbar"><span style={{ transform: `scaleX(${fill})` }} /></div>
          <ol>{STEPS.map((s, i) => <li key={s} className={st.step >= i ? "on" : ""}>{s}</li>)}</ol>
        </div>
      )}
      <div className="trows">
        <div><small>Model</small><span>{o.model}{o.build ? `, ${showBuild(o.build)}` : ""}</span></div>
        <div><small>Placed</small><span>{fmt(o.created_at)}</span></div>
        {o.shipped_at && <div><small>Shipped</small><span>{fmt(o.shipped_at)}</span></div>}
        {(o.city || o.country) && <div><small>Delivering to</small><span>{[o.city, o.country].filter(Boolean).join(", ")}</span></div>}
        {o.tracking_number && (
          <div><small>{o.carrier || "Tracking"}</small><span className="tnum">{o.tracking_number}</span><Copy text={o.tracking_number} /></div>
        )}
        {o.status === "awaiting_payment" && o.amount && o.wallet && (
          <>
            <div><small>Amount</small><span>{Number(o.amount).toFixed(2)} USDT</span><Copy text={Number(o.amount).toFixed(2)} /></div>
            <div><small>Network</small><span>{o.network}</span></div>
            <div><small>Wallet address</small><span className="tnum">{o.wallet}</span><Copy text={o.wallet} /></div>
          </>
        )}
      </div>
      {o.status === "reserved" && o.pay && (
        <a className="pdp-btn" href={`/checkout?reserved=${o.pay}`}>Pay the rest{o.left ? ` · ${new Intl.NumberFormat("en", { style: "currency", currency: (o.currency || "usd").toUpperCase() }).format(Number(o.left))}` : ""}</a>
      )}
      {o.tracking_url && <a className="pdp-btn" href={o.tracking_url} target="_blank" rel="noopener noreferrer">Track with {o.carrier || "carrier"}</a>}
      <button type="button" className="tagain" onClick={again}>Track another order</button>
    </div>
  );
}

export default function Track({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [state, action, pending] = useActionState<TrackResult | null, FormData>(trackOrder, null);
  const [k, setK] = useState(0);
  useEffect(() => { if (state) track("track_lookup", { found: !!state.ok }); }, [state]);
  useEffect(() => { if (open) track("track_open"); }, [open]);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!open) return;
    setShown(false);
    const r = requestAnimationFrame(() => setShown(true));
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", esc);
    return () => { cancelAnimationFrame(r); document.body.style.overflow = prev; window.removeEventListener("keydown", esc); };
  }, [open, onClose]);
  if (!open) return null;
  const found = state?.ok && k === 0 ? state.order : null;
  return (
    <div className={`tmodal${shown ? " in" : ""}`} role="dialog" aria-modal="true" aria-label="Track your order" onClick={onClose}>
      <div className="tsheet" onClick={(e) => e.stopPropagation()}>
        <div className="thead">
          <p>Track your order</p>
          <button type="button" className="tx" onClick={onClose} aria-label="Close"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        </div>
        <WorldMap pin={found?.country ? MAP_PINS[found.country] : undefined} label={found ? [found.city, found.country].filter(Boolean).join(", ") : undefined} />
        {found ? (
          <Result o={found} again={() => setK((n) => n + 1)} />
        ) : (
          <form action={(f) => { setK(0); action(f); }} className="tform">
            <input name="ref" required placeholder="Order number, e.g. EH123456" autoComplete="off" autoCapitalize="characters" spellCheck={false} />
            <input name="email" type="email" required placeholder="Email used for the order" autoComplete="email" />
            <button className="pdp-btn" disabled={pending}>{pending ? "Locating…" : "Track order"}</button>
            {state && !state.ok && k === 0 && <p className="wl-err">{state.msg}</p>}
            <p className="tnote">Your order number starts with EH and is in your confirmation email.</p>
          </form>
        )}
      </div>
    </div>
  );
}
