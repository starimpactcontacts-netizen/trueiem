"use client";
import { useActionState, useState, useTransition } from "react";
import { reviewLink, signIn, signOut, type Step } from "./account/actions";
import type { Account } from "@/lib/account";
import { REVIEW_FORM } from "./Trust";

const STATUS: Record<string, string> = { awaiting_payment: "Awaiting payment", paid: "Preparing", shipped: "On its way", out_for_delivery: "Out for delivery", delivered: "Delivered", cancelled: "Cancelled" };
const PAID = ["paid", "shipped", "out_for_delivery", "delivered"];
const nice = (m: string) => (m ? m.charAt(0).toUpperCase() + m.slice(1) : "Eveholm");

function SignIn() {
  const [s, action, pending] = useActionState<Step, FormData>(signIn, { step: "email", email: "" });
  return (
    <section className="acct">
      <h1>{s.step === "code" ? "Check your email" : "Sign in"}</h1>
      <p className="acct-sub">{s.step === "code" ? <>We sent a six-digit code to {s.email}.</> : "No password. We email you a code, and new accounts are created automatically."}</p>
      <form action={action} className="tform" key={s.step}>
        {s.step === "code" ? (
          <>
            <input type="hidden" name="email" value={s.email} />
            <input className="acct-code" name="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={7} placeholder="000000" aria-label="Six-digit code" autoFocus />
            <button className="pdp-btn" name="intent" value="verify" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
          </>
        ) : (
          <>
            <input name="email" type="email" required defaultValue={s.email} placeholder="Email" aria-label="Email" autoComplete="email" />
            <button className="pdp-btn" name="intent" value="start" disabled={pending}>{pending ? "Sending…" : "Continue"}</button>
          </>
        )}
        {s.msg && <p className="wl-err" role="alert">{s.msg}</p>}
        {s.step === "code" && <button className="tagain" name="intent" value="restart" formNoValidate disabled={pending}>Use another email or get a new code</button>}
      </form>
      <div className="acct-rows">
        <a href="#track"><span>Track your order<small>No account needed</small></span></a>
        <a href={REVIEW_FORM} target="_blank" rel="noopener"><span>Leave a review<small>Share your experience on Trustpilot</small></span></a>
      </div>
    </section>
  );
}

function Review({ a }: { a: Account }) {
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState(false);
  const [busy, start] = useTransition();
  const can = a.orders.some((o) => PAID.includes(o.status) && !o.invited) || (a.chatted && !a.chat_invited);
  const invited = a.chat_invited || a.orders.some((o) => o.invited);
  return (
    <div className="acct-card">
      <h2>Leave a review</h2>
      {sent ? <p>Trustpilot is emailing your personal review link to {a.email}. It can take a few minutes.</p>
        : can ? <p>Get your personal Trustpilot link by email and share your experience, good or bad.</p>
        : <p>Share your experience on Trustpilot, good or bad. You don&apos;t need to have ordered.</p>}
      {can && !sent ? (
        <>
          <button type="button" className="pdp-btn" disabled={busy} onClick={() => start(async () => { const r = await reviewLink().catch(() => ({ ok: false })); setSent(r.ok); setErr(!r.ok); })}>{busy ? "Sending…" : "Email me my review link"}</button>
          {err && <p className="wl-err" role="alert">That didn&apos;t work. Try again in a moment.</p>}
          <small>Trustpilot gets your name, email and a reference number, never what you bought.</small>
        </>
      ) : !sent && (
        <>
          <a className="pdp-btn" href={REVIEW_FORM} target="_blank" rel="noopener">Leave a review</a>
          <small>{invited ? "Your personal link was already sent. Look for an email from Trustpilot." : "After an order, or a chat with us while signed in, you can get a personal link for a verified review here."}</small>
        </>
      )}
    </div>
  );
}

export default function AccountView({ account: a }: { account: Account | null }) {
  if (!a) return <SignIn />;
  return (
    <section className="acct">
      <h1>Your account</h1>
      <p className="acct-sub">{a.email}</p>
      <Review a={a} />
      <h2 className="acct-h">Orders</h2>
      {a.orders.length ? (
        <ul className="acct-orders">
          {a.orders.map((o) => (
            <li key={o.ref}>
              <span>Eveholm {nice(o.model)}{o.build ? `, ${o.build}` : ""}<small>{o.ref}</small></span>
              <span>{STATUS[o.status] || "Preparing"}{o.tracking_url && <a href={o.tracking_url} target="_blank" rel="noopener noreferrer">Track</a>}</span>
            </li>
          ))}
        </ul>
      ) : <p className="acct-none">Orders placed with this email appear here.</p>}
      <div className="acct-rows">
        <a href="#track"><span>Track your order<small>With your order number</small></span></a>
        <a href="mailto:hello@eveholm.com"><span>Contact<small>hello@eveholm.com</small></span></a>
      </div>
      <form action={signOut}><button className="tagain">Sign out</button></form>
    </section>
  );
}
