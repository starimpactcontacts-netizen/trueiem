import { priceCents, type Doc } from "./content";
import { STEP, type Quote } from "./regions";

// Most models cost shop.price. One can have its own price (usd) and paid options.
// The picked options travel inside the build text, "Full silicone, Body heating", through the bag, checkout and orders.
// itflew.com/api/eve and the eve_crypto_order function in the database price it by the same rules.
// The sound option is shown as "Sound module". Its stored name stays the same, because checkout, open reservations
// and saved bags all match options by that name.
const SOUND = "Intimate sound", SOUND_SHOWN = "Sound module";
export const showBuild = (b: string) => b.replace(SOUND, SOUND_SHOWN);
export const keyBuild = (b: string) => b.replace(/sound module/i, SOUND);

export function priced(doc: Doc, slug: string, raw = "") {
  const p = doc.products?.[slug];
  const own = (p?.usd || 0) >= 1;
  const parts = keyBuild(raw).toLowerCase().split(",").map((x) => x.trim());
  const has = (x?: string) => !!x && parts.includes(x.toLowerCase());
  const names = p?.builds?.map((b) => b.name) || [];
  const picks = (p?.options || []).map((o) => Math.max(0, o.choices.findIndex((c) => has(c.add))));
  const chosen = (p?.options || []).map((o, i) => o.choices[picks[i]]).filter((c) => c?.add);
  const base = Math.max(0, names.findIndex(has));
  const cents = [own ? Math.round(p!.usd! * 100) : priceCents(doc.shop.price) || 0, ...chosen.map((c) => Math.round((c.usd || 0) * 100))];
  const total = cents.reduce((a, b) => a + b, 0);
  // What the launch offer takes off, as [regular, now] in cents. The crossed-out price includes the picked options.
  const deal = own && p?.offer && p.offer.regular > p.usd! ? [Math.round(p.offer.regular * 100), cents[0]] : null;
  return { own, deal, base, picks, cents, total, usd: total ? usd(total) : "", build: [names[base], ...chosen.map((c) => c.add)].filter(Boolean).join(", ") };
}
export type Priced = ReturnType<typeof priced>;

export const AIR = 45000; // Air freight in USD cents.
export const usd = (cents: number) => `$${(cents / 100).toLocaleString("en-US")}`;

// What a photo shows, for its description.
export const kindOf = (doc: Doc, slug: string) => doc.products?.[slug]?.kind || "life-size realistic AI companion figure";

// An amount in the shopper's currency (minor units), rounded down exactly like checkout does.
export function local(q: Quote, cents: number) {
  const step = STEP[q.currency] || 1;
  return Math.floor((cents * (q.rate || 1)) / step) * step;
}
