"use client";
import { useSyncExternalStore } from "react";

// The shopping bag and wishlist live only in the shopper's own browser. Nothing is sent to us until checkout.
export type BagItem = { slug: string; build: string; delivery: "sea" | "air" };
export type Bag = { bag: BagItem[]; wish: string[] };
const KEY = "eve_bag", BUYING = "eve_buying";
const EMPTY: Bag = { bag: [], wish: [] };
const subs = new Set<() => void>();
let raw: string | null = null, state = EMPTY;

const same = (a: BagItem, b: { slug: string; build: string }) => a.slug === b.slug && a.build === b.build;

function parse(s: string | null): Bag {
  try {
    const j = JSON.parse(s || "null");
    const bag = (Array.isArray(j?.bag) ? j.bag : []).filter((x: BagItem) => x && typeof x.slug === "string").map((x: BagItem) => ({ slug: x.slug, build: String(x.build || ""), delivery: x.delivery === "air" ? "air" as const : "sea" as const }));
    const wish = (Array.isArray(j?.wish) ? j.wish : []).filter((x: unknown) => typeof x === "string");
    return { bag, wish };
  } catch { return EMPTY; }
}
function snap(): Bag {
  let s: string | null = raw;
  try { s = localStorage.getItem(KEY); } catch {}
  if (s !== raw) { raw = s; state = parse(s); }
  return state;
}
function save(next: Bag) {
  const s = JSON.stringify(next);
  // In private tabs that refuse storage, the bag still works until the page is left.
  try { localStorage.setItem(KEY, s); } catch {}
  raw = s; state = next;
  subs.forEach((f) => f());
}
function subscribe(f: () => void) {
  subs.add(f);
  window.addEventListener("storage", f);
  return () => { subs.delete(f); window.removeEventListener("storage", f); };
}
export const useBag = () => useSyncExternalStore(subscribe, snap, () => EMPTY);

// Same model and build again: keep one line and take the newest delivery choice.
export function addToBag(x: BagItem) { const s = snap(); save({ ...s, bag: s.bag.some((y) => same(y, x)) ? s.bag.map((y) => (same(y, x) ? x : y)) : [...s.bag, x] }); }
export function removeFromBag(x: { slug: string; build: string }) { const s = snap(); save({ ...s, bag: s.bag.filter((y) => !same(y, x)) }); }
export function toggleWish(slug: string) { const s = snap(); save({ ...s, wish: s.wish.includes(slug) ? s.wish.filter((y) => y !== slug) : [...s.wish, slug] }); }

// Remember what checkout was opened for, so it leaves the bag once it is ordered.
export function buying(x: { slug: string; build: string }) { try { sessionStorage.setItem(BUYING, JSON.stringify(x)); } catch {} }
export function bought() {
  try { const x = JSON.parse(sessionStorage.getItem(BUYING) || "null"); sessionStorage.removeItem(BUYING); if (x?.slug) removeFromBag(x); } catch {}
}
