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

export type CryptoResult = { ok: true; ref: string; amount: number; network: string; address: string } | { ok: false; msg: string };

export async function cryptoOrder(_: unknown, form: FormData): Promise<CryptoResult> {
  const g = (k: string) => String(form.get(k) || "").trim().slice(0, 200);
  if (g("adult") !== "yes") return { ok: false, msg: "Please confirm you are 18 or older." };
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  const { data, error } = await sb.rpc("eve_crypto_order", {
    model: g("model").toLowerCase(),
    build: g("build"),
    email: g("email").toLowerCase(),
    name: g("name"),
    phone: g("phone"),
    address: { line1: g("line1"), line2: g("line2"), city: g("city"), state: g("state"), postal_code: g("postal_code"), country: g("country") },
  });
  if (error || !data?.ref) return { ok: false, msg: error?.message && error.message.length < 120 ? error.message : "Something went wrong. Try again." };
  return { ok: true, ref: data.ref, amount: Number(data.amount), network: data.network, address: data.address };
}
