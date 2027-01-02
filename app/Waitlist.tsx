"use client";
import { useActionState, useState } from "react";
import { joinWaitlist } from "./actions";

export default function Waitlist({ label = "Join the Waitlist", hero = false, source, block = false, href }: { label?: string; hero?: boolean; source?: string; block?: boolean; href?: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(joinWaitlist, null);
  if (href) return hero
    ? <a href={href} className="pill pill-go">{label}<span className="go" aria-hidden><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M7 17L17 7M8 7h9v9" /></svg></span></a>
    : <a href={href} className={block ? "pdp-btn" : "pill"}>{label}</a>;
  if (state?.ok) return <p className="wl-done">{state.msg}</p>;
  if (!open) return hero
    ? <button type="button" className="pill pill-go" onClick={() => setOpen(true)}>{label}<span className="go" aria-hidden><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M7 17L17 7M8 7h9v9" /></svg></span></button>
    : <button type="button" className={block ? "pdp-btn" : "pill"} onClick={() => setOpen(true)}>{label}</button>;
  return (
    <form action={action} className={hero ? "wl wl-hero" : block ? "wl wl-block" : "wl"}>
      {source && <input type="hidden" name="source" value={source} />}
      <input name="email" type="email" required autoFocus placeholder="Email address" aria-label="Email address" />
      <button className="pill" disabled={pending}>{pending ? "…" : "Join"}</button>
      {state && !state.ok && <p className="wl-err">{state.msg}</p>}
    </form>
  );
}
