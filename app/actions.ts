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
