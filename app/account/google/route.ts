import { createHash, randomBytes, timingSafeEqual } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { COOKIE, db } from "@/lib/account";
import { SITE } from "@/lib/agent";
import { GOOGLE_CLIENT_ID } from "@/lib/google";

// GET sends the shopper to Google. Google posts a signed ID token back to this same address.
// Supabase checks the token, and the database turns the verified email into a normal Eveholm session.
const STATE = "eve_google";
const SELF = "/account/google";
const home = () => (process.env.NODE_ENV === "production" && !process.env.GOOGLE_TEST_ORIGIN ? SITE : process.env.GOOGLE_TEST_ORIGIN || "http://localhost:3000");
const back = (q = "") => {
  const r = NextResponse.redirect(`${home()}/account${q}`, 303);
  r.cookies.set(STATE, "", { httpOnly: true, secure: true, sameSite: "none", path: SELF, maxAge: 0 });
  return r;
};

export async function GET() {
  if (!GOOGLE_CLIENT_ID) return back();
  const state = randomBytes(24).toString("hex"), nonce = randomBytes(24).toString("hex");
  const q = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID, redirect_uri: home() + SELF, response_type: "id_token", response_mode: "form_post",
    scope: "openid email", prompt: "select_account", state, nonce: createHash("sha256").update(nonce).digest("hex"),
  });
  const r = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${q}`, 303);
  // Google answers with a cross-site POST, so this one short-lived cookie has to be SameSite=None.
  r.cookies.set(STATE, `${state}.${nonce}`, { httpOnly: true, secure: true, sameSite: "none", path: SELF, maxAge: 600 });
  r.headers.set("Cache-Control", "no-store");
  return r;
}

export async function POST(req: NextRequest) {
  if (!GOOGLE_CLIENT_ID) return back();
  const form = await req.formData().catch(() => null);
  const get = (k: string) => { const v = form?.get(k); return typeof v === "string" ? v : ""; };
  const [state, nonce] = (req.cookies.get(STATE)?.value || "").split(".");
  const got = Buffer.from(get("state")), want = Buffer.from(state || "");
  if (!want.length || got.length !== want.length || !timingSafeEqual(got, want)) return back("?google=failed");
  if (get("error")) return back(get("error") === "access_denied" ? "" : "?google=failed");
  try {
    const { data, error } = await db().auth.signInWithIdToken({ provider: "google", token: get("id_token"), nonce });
    if (error || !data.session) throw error || new Error("no session");
    const as = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false }, global: { headers: { Authorization: `Bearer ${data.session.access_token}` } } });
    const { data: t, error: e } = await as.rpc("eve_login_google");
    if (e || !/^[0-9a-f]{64}$/.test(String(t))) throw e || new Error("no token");
    const r = back();
    r.cookies.set(COOKIE, String(t), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 90 * 86400 });
    return r;
  } catch (e) {
    console.error("google sign-in", e instanceof Error ? e.message : "failed");
    return back("?google=failed");
  }
}
