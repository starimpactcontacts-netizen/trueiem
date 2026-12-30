"use client";
import { useActionState, useState } from "react";
import { SignIn } from "./Account";
import { join, payout, type Said } from "./creators/actions";
import { signOut } from "./account/actions";

export type Creator = { email: string; code: string | null; active?: boolean; payout_method?: string | null; payout_to?: string | null; visits?: number; sales?: { at: string; usd: number; state: string }[] };
const STATE: Record<string, string> = { reserved: "Reserved", pending: "On its way", ready: "Ready to pay", paid: "Paid", cancelled: "Cancelled" };
const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
const NONE: Said = { msg: "" };

function CopyRow({ label, text }: { label: string; text: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="cr-copy">
      <span><small>{label}</small>{text}</span>
      <button type="button" aria-label={`Copy ${label.toLowerCase()}`} onClick={() => navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); })}>{done ? "Copied" : "Copy"}</button>
    </div>
  );
}

function Join({ email }: { email: string }) {
  const [s, action, pending] = useActionState(join, NONE);
  const [code, setCode] = useState(""), [link, setLink] = useState(""), [adult, setAdult] = useState(false);
  return (
    <section className="acct">
      <h2>Choose your code</h2>
      <p className="acct-sub">It becomes your link, and people can type it at checkout. You can&apos;t change it later.</p>
      <form action={action} className="tform" onReset={(e) => e.preventDefault()}>{/* Keeps what was typed when a code is refused. */}
        <input name="code" required value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20))} placeholder="Your code" aria-label="Your code" autoComplete="off" autoCapitalize="characters" spellCheck={false} />
        <p className="cr-hint">eveholm.com/{code || "YOURCODE"}</p>
        <input name="link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="Your main profile, like x.com/you (optional)" aria-label="Your main profile (optional)" autoComplete="off" />
        <label className="cr-ok"><input type="checkbox" name="adult" value="yes" checked={adult} onChange={(e) => setAdult(e.target.checked)} /><span>I&apos;m 18 or older and agree to the <a href="/terms#creators" target="_blank">creator terms</a>.</span></label>
        <button className="pdp-btn" disabled={pending}>{pending ? "Creating…" : "Create my code"}</button>
        {s.msg && <p className="wl-err" role="alert">{s.msg}</p>}
      </form>
      <p className="acct-sub cr-as">Signed in as {email}</p>
      <form action={signOut}><button className="tagain">Sign out</button></form>
    </section>
  );
}

function Payout({ c }: { c: Creator }) {
  const [s, action, pending] = useActionState(payout, NONE);
  const [how, setHow] = useState(c.payout_method || "paypal");
  const [to, setTo] = useState(c.payout_to || "");
  return (
    <form action={action} className="tform">
      <input type="hidden" name="method" value={how} />
      <div className="ship cr-how" role="radiogroup" aria-label="How to pay you">
        {[["paypal", "PayPal"], ["usdt", "USDT on Solana"]].map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={how === k} className={how === k ? "on" : ""} onClick={() => { if (k !== how) { setHow(k); setTo(k === c.payout_method ? c.payout_to || "" : ""); } }}><span>{l}</span></button>)}
      </div>
      <input name="dest" required value={to} onChange={(e) => setTo(e.target.value)} placeholder={how === "usdt" ? "Solana wallet address" : "PayPal email"} aria-label={how === "usdt" ? "Solana wallet address" : "PayPal email"} autoComplete="off" spellCheck={false} />
      <button className="pdp-btn" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
      {s.msg && <p className={s.ok ? "cr-hint" : "wl-err"} role="status">{s.msg}</p>}
    </form>
  );
}

export default function Creators({ me, bonnie }: { me: Creator | null; bonnie: boolean }) {
  if (!me) return <SignIn title="Join or sign in" sub="Enter your email and we'll send you a code. No password." plain />;
  if (!me.code) return <Join email={me.email} />;
  const sales = me.sales || [];
  const sum = (...st: string[]) => sales.filter((x) => st.includes(x.state)).reduce((n, x) => n + Number(x.usd), 0);
  return (
    <section className="acct">
      <h2>Your code is {me.code}</h2>
      {me.active === false && <p className="wl-err" role="status">Your code is switched off. Email hello@eveholm.com.</p>}
      <CopyRow label="Your link" text={`eveholm.com/${me.code}`} />
      {bonnie && <CopyRow label="Straight to Bonnie" text={`eveholm.com/shop/bonnie?by=${me.code}`} />}
      <dl className="cr-n">
        <div><dt>Visitors, 30 days</dt><dd>{(me.visits || 0).toLocaleString("en-US")}</dd></div>
        <div><dt>Sales</dt><dd>{sales.filter((x) => !["cancelled", "reserved"].includes(x.state)).length}</dd></div>
        <div><dt>Coming to you</dt><dd>{usd(sum("pending", "ready"))}</dd></div>
        <div><dt>Paid out</dt><dd>{usd(sum("paid"))}</dd></div>
      </dl>
      <h3 className="acct-h">Your sales</h3>
      {sales.length ? <ul className="acct-orders">{sales.map((x, i) => <li key={i}><span>{usd(Number(x.usd))}<small>{new Date(x.at).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })}</small></span><span>{STATE[x.state] || x.state}</span></li>)}</ul>
        : <p className="acct-none">Your first sale shows up here.</p>}
      <h3 className="acct-h">How we pay you</h3>
      <Payout c={me} />
      <form action={signOut}><button className="tagain">Sign out</button></form>
    </section>
  );
}
