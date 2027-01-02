"use client";
import { showBuild } from "@/lib/pricing";
import { useActionState } from "react";
import { signIn, signOut, type Step } from "./account/actions";
import type { Account } from "@/lib/account";

const STATUS: Record<string, string> = { awaiting_payment: "Awaiting payment", reserved: "Reserved", paid: "Preparing", shipped: "On its way", out_for_delivery: "Out for delivery", delivered: "Delivered", cancelled: "Cancelled" };
const nice = (m: string) => (m ? m.charAt(0).toUpperCase() + m.slice(1) : "Eveholm");

const G = <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /></svg>;

export function SignIn({ google, failed, title = "Sign in", sub, plain }: { google?: boolean; failed?: boolean; title?: string; sub?: string; plain?: boolean }) {
  const H = plain ? "h2" : "h1";
  const [s, action, pending] = useActionState<Step, FormData>(signIn, { step: "email", email: "" });
  return (
    <section className="acct">
      <H>{s.step === "code" ? "Check your email" : title}</H>
      <p className="acct-sub">{s.step === "code" ? <>We sent a six-digit code to {s.email}.</> : sub || "No password. We email you a code, and new accounts are created automatically."}</p>
      <form action={action} className="tform" key={s.step}>
        {s.step === "code" ? (
          <>
            <input type="hidden" name="email" value={s.email} />
            <input className="acct-code" name="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={7} placeholder="000000" aria-label="Six-digit code" autoFocus={!plain || undefined} />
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
      {!plain && <div className="acct-rows">
        <a href="#track"><span>Track your order<small>No account needed</small></span></a>
      </div>}
    </section>
  );
}

export default function AccountView({ account: a, google, failed }: { account: Account | null; google?: boolean; failed?: boolean }) {
  if (!a) return <SignIn google={google} failed={failed} />;
  return (
    <section className="acct">
      <h1>Your account</h1>
      <p className="acct-sub">{a.email}</p>
      <h2 className="acct-h">Orders</h2>
      {a.orders.length ? (
        <ul className="acct-orders">
          {a.orders.map((o) => (
            <li key={o.ref}>
              <span>Eveholm {nice(o.model)}{o.build ? `, ${showBuild(o.build)}` : ""}<small>{o.ref}</small></span>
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
