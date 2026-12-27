"use client";
import { useActionState, useState, useTransition } from "react";
import { reviewLink, signIn, signOut, type Step } from "./account/actions";
import type { Account } from "@/lib/account";
import { REVIEW_FORM } from "./Trust";

const STATUS: Record<string, string> = { awaiting_payment: "Awaiting payment", paid: "Preparing", shipped: "On its way", out_for_delivery: "Out for delivery", delivered: "Delivered", cancelled: "Cancelled" };
const PAID = ["paid", "shipped", "out_for_delivery", "delivered"];
const nice = (m: string) => (m ? m.charAt(0).toUpperCase() + m.slice(1) : "Eveholm");

const G = <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /></svg>;

function SignIn({ google, failed }: { google?: boolean; failed?: boolean }) {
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
      {google && s.step === "email" && (
        <>
          <p className="acct-or">or</p>
          <a className="acct-g" href="/account/google" rel="nofollow">{G}Continue with Google</a>
          {failed && !s.msg && <p className="wl-err acct-ge" role="alert">Google sign-in didn&apos;t work. Try again, or use your email.</p>}
        </>
      )}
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

export default function AccountView({ account: a, google, failed }: { account: Account | null; google?: boolean; failed?: boolean }) {
  if (!a) return <SignIn google={google} failed={failed} />;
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
