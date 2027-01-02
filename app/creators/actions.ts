"use server";
import { revalidatePath } from "next/cache";
import { db, token } from "@/lib/account";

export type Said = { msg: string; ok?: boolean };
const say = (m?: string) => (m && m.length < 80 ? m : "Something went wrong. Try again.");

export async function join(_: Said, form: FormData): Promise<Said> {
  const code = String(form.get("code") || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (form.get("adult") !== "yes") return { msg: "Please confirm you are 18 or older and agree to the terms." };
  const { error } = await db().rpc("eve_creator_join", { token: (await token()) || "", code, link: String(form.get("link") || "").slice(0, 200) });
  if (error) return { msg: say(error.message) };
  revalidatePath("/creators");
  return { msg: "", ok: true };
}

export async function payout(_: Said, form: FormData): Promise<Said> {
  const { error } = await db().rpc("eve_creator_payout", { token: (await token()) || "", method: String(form.get("method") || ""), dest: String(form.get("dest") || "").slice(0, 254) });
  if (error) return { msg: say(error.message) };
  revalidatePath("/creators");
  return { msg: "Saved.", ok: true };
}
