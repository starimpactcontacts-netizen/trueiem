"use client";
import { fmt, money, useQuote } from "./Region";
import type { Quote } from "@/lib/regions";

// Published or announced prices, checked December 2026. Sources are listed in the research article.
const OTHERS = [
  { name: "Lovense Emily", usd: 4000, from: true, what: "Talks, moves her head", when: "Planned for 2027" },
  { name: "Realbotix, full body", usd: 59950, what: "Talks and moves", when: "Reservations, ships 2027" },
  { name: "DroidUp Moya", usd: 173000, what: "Walks, warm skin", when: "Expected price" },
];

// Shown in the visitor's currency, like every other price on the page.
function other(q: Quote | null, usd: number, base: number, from?: boolean) {
  const local = !!q?.amount && q.currency !== "usd";
  const one = (n: number) => {
    if (!q || !local) return `$${n.toLocaleString("en-US")}`;
    const minor = (n * q.amount) / base;
    const step = Math.pow(10, Math.floor(Math.log10(minor)) - 1);
    return money(q, Math.round(minor / step) * step);
  };
  return (from ? (local ? "From about " : "From ") : local ? "About " : "") + one(usd);
}

export default function Value({ price }: { price: string }) {
  const q = useQuote();
  const base = Number(price.replace(/[^\d.]/g, ""));
  if (!base) return null;
  const ours = fmt(q, price);
  return (
    <section className="val" aria-label="Price compared with companion robots">
      <div className="val-h">
        <h2>The new era of AI companions, at a fraction of the price.</h2>
        <p>Companion robots can cost as much as a car, and most have not shipped yet. Eveholm puts a life-size, realistic companion in your home for {ours}, with a more advanced series joining the lineup soon.</p>
      </div>
      <ul>
        <li className="val-us"><b>Eveholm Series 1</b><strong>{ours}</strong><span>Life-size, lifelike skin, posable</span><em>Available now</em></li>
        <li className="val-us val-ai"><b>Eveholm, next series</b><strong>Coming soon</strong><span>More advanced</span><em>Price to be announced</em></li>
        {OTHERS.map((o) => <li key={o.name}><b>{o.name}</b><strong>{other(q, o.usd, base, o.from)}</strong><span>{o.what}</span><em>{o.when}</em></li>)}
      </ul>
      <p className="val-n">Series 1 is posed by hand unless you add AI movement. AI voice and movement cost extra, and each product page shows what is in stock. The other three are robots. Published or announced prices, December 2026. <a href="/research/ai-sex-robots-2027">See the full comparison and sources</a></p>
    </section>
  );
}
