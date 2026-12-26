import { NextResponse } from "next/server";
import { createHash } from "crypto";

// First-party analytics intake. Without cookie consent, visitors are counted with a
// daily-rotating hash (no cookie, no stored IP). With consent, the browser's own id is used.
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp|telegram|discord|curl|wget|python|axios|node-fetch|go-http|vercel-screenshot/i;

function ua(u: string) {
  const device = /ipad|tablet/i.test(u) ? "tablet" : /mobi|iphone|android/i.test(u) ? "mobile" : "desktop";
  const browser = /edg\//i.test(u) ? "Edge" : /opr\/|opera/i.test(u) ? "Opera" : /samsungbrowser/i.test(u) ? "Samsung" : /crios|chrome/i.test(u) ? "Chrome" : /fxios|firefox/i.test(u) ? "Firefox" : /safari/i.test(u) ? "Safari" : "Other";
  const os = /iphone|ipad|ios/i.test(u) ? "iOS" : /android/i.test(u) ? "Android" : /mac os/i.test(u) ? "macOS" : /windows/i.test(u) ? "Windows" : /linux/i.test(u) ? "Linux" : "Other";
  return { device, browser, os };
}
const dec = (v: string | null) => { try { return v ? decodeURIComponent(v) : null; } catch { return v; } };

export async function POST(req: Request) {
  const agent = req.headers.get("user-agent") || "";
  if (!agent || BOT.test(agent)) return new NextResponse(null, { status: 204 });
  let body: { events?: { type?: string; path?: string; ref?: string; utm?: Record<string, string>; props?: Record<string, unknown> }[]; vid?: string; sid?: string; consent?: boolean };
  try { body = await req.json(); } catch { return new NextResponse(null, { status: 204 }); }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
  const day = new Date().toISOString().slice(0, 10);
  const consent = body.consent === true && typeof body.vid === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(body.vid);
  const vid = consent ? body.vid! : "h" + createHash("sha256").update(`eveholm:${day}:${ip}:${agent}`).digest("base64url").slice(0, 22);
  const sid = consent && typeof body.sid === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(body.sid) ? body.sid : vid;
  const geo = { country: req.headers.get("x-vercel-ip-country"), region: dec(req.headers.get("x-vercel-ip-country-region")), city: dec(req.headers.get("x-vercel-ip-city")) };
  const u = ua(agent);
  const events = (Array.isArray(body.events) ? body.events : []).slice(0, 20).map((e) => {
    let ref = String(e.ref || "");
    try { const h = new URL(ref).hostname.replace(/^www\./, ""); ref = /eveholm\.com$/.test(h) ? "" : h; } catch { ref = ""; }
    return { vid, sid, consent, type: String(e.type || ""), path: String(e.path || "").slice(0, 300), ref, utm: e.utm, props: e.props, ...geo, ...u };
  });
  if (!events.length) return new NextResponse(null, { status: 204 });
  try {
    await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/eve_log`, {
      method: "POST",
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ev: events }),
      cache: "no-store",
    });
  } catch {}
  return new NextResponse(null, { status: 204 });
}
