export const CLIENT_ID = "156608582275-3ls9tvh5mt61sv580ioon4igjd3as2k5.apps.googleusercontent.com";

// deno-lint-ignore no-explicit-any
export async function verifiedEmail(jwtVerify: any, keys: any, token: unknown, nonce: unknown): Promise<string | null> {
  if (typeof token !== "string" || token.length > 6000 || typeof nonce !== "string" || !/^[0-9a-f]{48}$/.test(nonce)) return null;
  try {
    const { payload } = await jwtVerify(token, keys, { issuer: ["https://accounts.google.com", "accounts.google.com"], audience: CLIENT_ID, algorithms: ["RS256"], maxTokenAge: "10m", clockTolerance: 30 });
    const sum = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(nonce)));
    const want = Array.from(sum, (b) => b.toString(16).padStart(2, "0")).join("");
    if (payload.nonce !== want || payload.email_verified !== true || typeof payload.email !== "string") return null;
    return payload.email.trim().toLowerCase();
  } catch {
    return null;
  }
}
