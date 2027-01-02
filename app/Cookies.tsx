"use client";
import { useEffect, useState } from "react";
import { keepBy } from "@/lib/by";
import { consent, track } from "@/lib/track";

export default function Cookies({ raised }: { raised?: boolean }) {
  const [show, setShow] = useState(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (consent() !== null) return;
    let t: ReturnType<typeof setTimeout>;
    // Waits for the location prompt (shown in the same spot) to be answered first.
    const go = () => { if ((window as unknown as { __eveRg?: boolean }).__eveRg) return; setShow(true); t = setTimeout(() => setOn(true), 60); };
    const first = setTimeout(go, 1500);
    window.addEventListener("eve-region-done", go);
    return () => { clearTimeout(first); clearTimeout(t); window.removeEventListener("eve-region-done", go); };
  }, []);
  if (!show) return null;
  const pick = (v: "yes" | "no") => {
    try { localStorage.setItem("eve_consent", v); } catch {}
    if (v === "no") document.cookie = "eve_vid=; Max-Age=0; Path=/";
    keepBy();
    track("consent", { choice: v });
    setOn(false); setTimeout(() => setShow(false), 350);
  };
  return (
    <div className={`ck${on ? " in" : ""}${raised ? " up" : ""}`} role="dialog" aria-label="Cookie consent">
      <p className="ck-h">Help us improve with cookies</p>
      <p className="ck-b">We use cookies to understand how the site is used and to improve your experience. You can accept or reject analytics cookies. See our <a href="/privacy">privacy policy</a> and <a href="/terms">terms</a>.</p>
      <div className="ck-a">
        <button type="button" onClick={() => pick("yes")}>Accept</button>
        <button type="button" onClick={() => pick("no")}>Reject</button>
      </div>
    </div>
  );
}
