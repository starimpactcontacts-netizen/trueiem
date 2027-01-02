"use client";
import { fmt, money, useQuote } from "./Region";

// A price inside running text, in the visitor's currency.
export default function Local({ usd, air }: { usd: string; air?: boolean }) {
  const q = useQuote();
  if (!air) return <>{fmt(q, usd)}</>;
  return <>{q?.air && q.currency !== "usd" ? money(q, q.air) : usd}</>;
}
