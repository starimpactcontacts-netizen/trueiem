"use client";
import { useSyncExternalStore } from "react";

// The 18+ confirmation, kept in the shopper's own browser so they only tick it once.
const KEY = "eve_adult";
const subs = new Set<() => void>();
let here = false; // Private tabs that refuse storage keep it until the page is left.

export function isAdult() { try { return localStorage.getItem(KEY) === "1" || here; } catch { return here; } }
export function setAdult(on: boolean) {
  here = on;
  try { if (on) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch {}
  subs.forEach((f) => f());
}
function subscribe(f: () => void) {
  subs.add(f);
  window.addEventListener("storage", f);
  return () => { subs.delete(f); window.removeEventListener("storage", f); };
}
export const useAdult = () => useSyncExternalStore(subscribe, isAdult, () => false);
