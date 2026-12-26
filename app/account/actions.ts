"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { COOKIE, db, token } from "@/lib/account";

export type Step = { step: "email" | "code"; email: string; msg?: string };

const say = (m?: string) => (m && m.length < 120 ? m : "Something went wrong. Try again.");

// One form, two steps: ask for the email, then the six-digit code sent to it.
export async function signIn(_: Step, form: FormData): Promise<Step> {
  const email = String(form.get("email") || "").trim().toLowerCase().slice(0, 254);
  const code = String(form.get("code") || "").replace(/\D/g, "");
  if (form.get("intent") === "restart") return { step: "email", email };
  if (form.get("intent") !== "verify") {
    const { error } = await db().rpc("eve_login_start", { email });
    return error ? { step: "email", email, msg: say(error.message) } : { step: "code", email };
  }
  if (code.length !== 6) return { step: "code", email, msg: "Enter the six digits from the email." };
  const { data, error } = await db().rpc("eve_login_verify", { email, code });
  if (error) return { step: "code", email, msg: say() };
  if (!data) return { step: "code", email, msg: "That code is wrong or has expired." };
  (await cookies()).set(COOKIE, String(data), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 90 * 86400 });
  revalidatePath("/account");
  return { step: "email", email: "" };
}

export async function signOut() {
  const t = await token();
  if (t) await db().rpc("eve_logout", { token: t });
  (await cookies()).delete(COOKIE);
  revalidatePath("/account");
}

export async function reviewLink(): Promise<{ ok: boolean }> {
  const t = await token();
  if (!t) return { ok: false };
  const { data } = await db().rpc("eve_review_invite", { token: t });
  return { ok: data === true };
}
