"use client";
import { useActionState, useState } from "react";
import { joinWaitlist } from "./actions";

export default function Waitlist({ label = "Join the Waitlist" }: { label?: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(joinWaitlist, null);
  if (state?.ok) return <p className="wl-done">{state.msg}</p>;
  if (!open) return <button type="button" className="pill" onClick={() => setOpen(true)}>{label}</button>;
  return (
    <form action={action} className="wl">
      <input name="email" type="email" required autoFocus placeholder="Email address" aria-label="Email address" />
      <button className="pill" disabled={pending}>{pending ? "…" : "Join"}</button>
      {state && !state.ok && <p className="wl-err">{state.msg}</p>}
    </form>
  );
}
