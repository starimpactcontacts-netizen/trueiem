"use server";
import { createClient } from "@supabase/supabase-js";

export async function joinWaitlist(_: unknown, form: FormData): Promise<{ ok: boolean; msg: string }> {
  const email = String(form.get("email") || "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254) return { ok: false, msg: "Enter a valid email." };
  const raw = String(form.get("source") || "").toLowerCase();
  const source = /^[a-z0-9-]{1,30}$/.test(raw) ? `landing:${raw}` : "landing";
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  const { error } = await sb.from("waitlist").insert({ email, source });
  if (error && error.code !== "23505") return { ok: false, msg: "Something went wrong. Try again." };
  return { ok: true, msg: "You're on the list. We will email you first." };
}

// The code as it is saved, "" when there is no such code.
export async function checkCode(raw: string): Promise<string> {
  const c = String(raw).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20);
  if (c.length < 3) return "";
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  const { data, error } = await sb.rpc("eve_code_ok", { c });
  if (error) throw new Error("code");
  return typeof data === "string" ? data : "";
}

// A shopper wants to pay with crypto. The database saves it and emails the shop.
export async function cryptoAsk(a: { slug: string; build: string; delivery: string; coin: string; email: string }): Promise<{ ok: boolean; msg: string }> {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  const { error } = await sb.rpc("eve_crypto_ask", { model: String(a.slug), build: String(a.build).slice(0, 200), delivery: a.delivery === "air" ? "air" : "sea", coin: String(a.coin).slice(0, 20), email: String(a.email).slice(0, 255) });
  if (!error) return { ok: true, msg: "" };
  return { ok: false, msg: error.code === "P0001" ? error.message : "" };
}

export type TrackedOrder = { ref: string; status: string; method: string; model: string; build: string | null; created_at: string; shipped_at: string | null; carrier: string | null; tracking_number: string | null; tracking_url: string | null; city: string | null; country: string | null; amount: number | null; network: string | null; wallet: string | null; left?: number | null; currency?: string | null; pay?: string | null };
export type TrackResult = { ok: true; order: TrackedOrder } | { ok: false; msg: string };

export async function trackOrder(_: unknown, form: FormData): Promise<TrackResult> {
  const ref = String(form.get("ref") || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  const email = String(form.get("email") || "").trim().toLowerCase().slice(0, 254);
  if (!/^EH\d{6}$/.test(ref)) return { ok: false, msg: "Order numbers look like EH123456." };
  if (!email.includes("@")) return { ok: false, msg: "Enter the email you used for the order." };
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  const { data, error } = await sb.rpc("eve_track", { order_ref: ref, email });
  if (error) return { ok: false, msg: error.message.length < 120 ? error.message : "Couldn't check right now. Try again in a minute." };
  if (!data) return { ok: false, msg: "We couldn't find that order. Check the order number and email." };
  const m = String(data.model || "");
  return { ok: true, order: { ...data, model: m ? "Eveholm " + m.charAt(0).toUpperCase() + m.slice(1) : "Eveholm" } };
}
