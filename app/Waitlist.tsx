"use client";
import { useActionState } from "react";
import { joinWaitlist } from "./actions";

export default function Waitlist() {
  const [state, action, pending] = useActionState(joinWaitlist, null);
  if (state?.ok) return <p className="wl-done">{state.msg}</p>;
  return (
    <form action={action} className="wl">
      <input name="email" type="email" required placeholder="Email address" aria-label="Email address" />
      <button disabled={pending}>{pending ? "…" : "Get first access"}</button>
      {state && !state.ok && <p className="wl-err">{state.msg}</p>}
    </form>
  );
}
