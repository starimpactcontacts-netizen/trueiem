"use client";
// The creator code a visitor came with (eveholm.com/CODE) or typed at checkout. It is kept until the tab
// closes, or for 30 days if the visitor accepted cookies.
import { consent } from "./track";
const KEY = "eve_by", MAX = 30 * 86400000;

export function getBy(): string {
  try {
    const s = sessionStorage.getItem(KEY);
    if (s !== null) return s;
    const k = JSON.parse(localStorage.getItem(KEY) || "null") as { code: string; t: number } | null;
    return k && /^[A-Z0-9]{3,20}$/.test(k.code) && Date.now() - k.t < MAX ? k.code : "";
  } catch { return ""; }
}
export function setBy(code: string) {
  try {
    sessionStorage.setItem(KEY, code);
    if (code && consent() === "yes") localStorage.setItem(KEY, JSON.stringify({ code, t: Date.now() }));
    else localStorage.removeItem(KEY);
  } catch {}
}
// After the cookie choice changes, keep or forget the code to match it.
export const keepBy = () => { const c = getBy(); if (c) setBy(c); };
