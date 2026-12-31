"use client";
import { useActionState, useEffect } from "react";
import { track } from "@/lib/track";
import { joinWaitlist } from "./actions";

// Email signup under the buy buttons, for visitors who aren't ready to order yet.
export default function Signup({ source }: { source: string }) {
  const [state, action, pending] = useActionState(joinWaitlist, null);
  useEffect(() => { if (state?.ok) track("signup", { model: source }); }, [state?.ok, source]);
  return (
    <section className="sup" aria-labelledby="sup-h">
      <h2 id="sup-h">Not ready yet?</h2>
      <p>Get an email when a new model arrives or her price changes.</p>
      {state?.ok ? <p className="sup-ok" role="status">You’re on the list.</p> : (
        <form action={action}>
          <input type="hidden" name="source" value={source} />
          <div className="sup-r">
            <input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="Email address" aria-label="Email address" />
            <button disabled={pending}>{pending ? "Signing up…" : "Sign up"}</button>
          </div>
          {state && <p className="sup-e" role="alert">{state.msg}</p>}
          <small>18+ only. Unsubscribe any time. <a href="/privacy">Privacy</a></small>
        </form>
      )}
    </section>
  );
}
