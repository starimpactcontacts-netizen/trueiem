import "server-only";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";

export const COOKIE = "eve_account";
export type AccountOrder = { ref: string; status: string; model: string; build: string | null; created_at: string; carrier: string | null; tracking_url: string | null; invited: boolean };
export type Account = { email: string; chatted: boolean; chat_invited: boolean; orders: AccountOrder[] };

export const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
export async function token() {
  const t = (await cookies()).get(COOKIE)?.value;
  return t && /^[0-9a-f]{64}$/.test(t) ? t : null;
}
export async function loadAccount(): Promise<Account | null> {
  const t = await token();
  if (!t) return null;
  const { data } = await db().rpc("eve_account", { token: t });
  return (data as Account | null) ?? null;
}
