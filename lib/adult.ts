"use client";
// Tapping a buy button confirms the shopper is 18 or older. Kept in their own browser, so checkout knows.
const KEY = "eve_adult";
let here = false; // Private tabs that refuse storage keep it until the page is left.

export function isAdult() { try { return localStorage.getItem(KEY) === "1" || here; } catch { return here; } }
export function setAdult() {
  here = true;
  try { localStorage.setItem(KEY, "1"); } catch {}
}
