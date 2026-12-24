"use client";
import { useEffect, useState } from "react";
import { consent, track } from "@/lib/track";

export default function Cookies({ raised }: { raised?: boolean }) {
  const [show, setShow] = useState(false);
  const [on, setOn] = useState(false);
  useEffect(() => { if (consent() === null) { setShow(true); const t = setTimeout(() => setOn(true), 600); return () => clearTimeout(t); } }, []);
  if (!show) return null;
  const pick = (v: "yes" | "no") => {
    try { localStorage.setItem("eve_consent", v); } catch {}
    if (v === "no") document.cookie = "eve_vid=; Max-Age=0; Path=/";
    track("consent", { choice: v });
    setOn(false); setTimeout(() => setShow(false), 350);
  };
  return (
    <div className={`ck${on ? " in" : ""}${raised ? " up" : ""}`} role="dialog" aria-label="Cookie consent">
      <p className="ck-h">Help us improve with cookies</p>
      <p className="ck-b">We use cookies to understand how the site is used and to improve your experience. You can accept or reject analytics cookies.</p>
      <div className="ck-a">
        <button type="button" onClick={() => pick("yes")}>Accept</button>
        <button type="button" onClick={() => pick("no")}>Reject</button>
      </div>
    </div>
  );
}
