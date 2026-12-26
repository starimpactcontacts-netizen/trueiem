"use client";
// Client side of Eveholm analytics. No cookies or storage unless the visitor accepts cookies.
const rnd = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_"[b & 63]).join("");

export function consent(): "yes" | "no" | null {
  try { const v = localStorage.getItem("eve_consent"); return v === "yes" || v === "no" ? v : null; } catch { return null; }
}
function ids() {
  if (consent() !== "yes") return {};
  let vid = document.cookie.match(/(?:^|; )eve_vid=([^;]+)/)?.[1];
  if (!vid) { vid = rnd(); }
  document.cookie = `eve_vid=${vid}; Max-Age=31536000; Path=/; SameSite=Lax; Secure`;
  let sid = sessionStorage.getItem("eve_sid");
  if (!sid) { sid = rnd(); sessionStorage.setItem("eve_sid", sid); }
  return { vid, sid };
}
function owner() { try { return localStorage.getItem("eve_owner") === "1"; } catch { return false; } }

export function track(type: string, props?: Record<string, unknown>) {
  if (typeof window === "undefined" || owner()) return;
  const q = new URLSearchParams(location.search);
  const utm: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ref"]) { const v = q.get(k); if (v) utm[k.replace("utm_", "")] = v.slice(0, 80); }
  const body = JSON.stringify({ ...ids(), consent: consent() === "yes", events: [{ type, path: location.pathname, ref: type === "pageview" ? document.referrer : "", utm: Object.keys(utm).length ? utm : undefined, props }] });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon("/api/e", new Blob([body], { type: "application/json" }));
    else fetch("/api/e", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } });
  } catch {}
}
