// Google sign-in for eveholm.com, called by app/account/google/route.ts.
// Checks the ID token Google signed for us, then opens a normal Eveholm session for that email.
// Public endpoint: nothing works without a fresh Google token made for our client ID plus the nonce
// that only the shopper's own browser cookie holds.
import { createRemoteJWKSet, jwtVerify } from "npm:jose@6.1.0";
import { createClient } from "npm:@supabase/supabase-js@2";
import { verifiedEmail } from "./verify.ts";

const keys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));
const admin = () => {
  const named = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
  return createClient(Deno.env.get("SUPABASE_URL")!, named.default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
};
const say = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return say(405, { error: "method" });
  const { id_token, nonce } = await req.json().catch(() => ({}));
  const email = await verifiedEmail(jwtVerify, keys, id_token, nonce);
  if (!email) return say(401, { error: "not verified" });
  const { data, error } = await admin().rpc("eve_login_google", { p_email: email });
  if (error || !data) { console.error("session", error?.message); return say(500, { error: "session" }); }
  return say(200, { token: data });
});
