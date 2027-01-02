"use client";
import { useEffect, useState } from "react";
import { keepBy } from "@/lib/by";
import { consent } from "@/lib/track";

// Lets a visitor change the analytics choice later, as easily as they made it.
export default function CookieChoice() {
  const [v, setV] = useState<"yes" | "no" | null>(null);
  useEffect(() => { setV(consent()); }, []);
  const pick = (x: "yes" | "no") => {
    try { localStorage.setItem("eve_consent", x); } catch {}
    if (x === "no") {
      document.cookie = "eve_vid=; Max-Age=0; Path=/";
      try { sessionStorage.removeItem("eve_sid"); } catch {}
    }
    keepBy();
    setV(x);
  };
  return (
    <div className="gd-ck">
      <p aria-live="polite">Analytics cookies: {v === "yes" ? "accepted" : v === "no" ? "rejected" : "not chosen yet, so off"}</p>
      <button type="button" aria-pressed={v === "yes"} onClick={() => pick("yes")}>Accept</button>
      <button type="button" aria-pressed={v === "no"} onClick={() => pick("no")}>Reject</button>
    </div>
  );
}
