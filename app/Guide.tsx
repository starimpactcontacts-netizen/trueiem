import type { ReactNode } from "react";
import { Price } from "./Region";
import type { Priced } from "@/lib/pricing";

// Plain information pages: shop, delivery and returns, comparisons. Same layout as the research
// article, in the site font (.gd).
type Shot = { url: string; name: string; href: string; slug: string; kind: string; item: Priced };

export default function Guide({ title, dek, by, children }: { title: string; dek: ReactNode; by?: ReactNode; children: ReactNode }) {
  return (
    <article className="art gd">
      <header className="art-top">
        <h1>{title}</h1>
        <p className="art-dek">{dek}</p>
        {by && <p className="art-by">{by}</p>}
      </header>
      {children}
    </article>
  );
}

export function Table({ head, rows, caption }: { head: string[]; rows: ReactNode[][]; caption?: ReactNode }) {
  return (
    <figure className={`art-t c${head.length}`}>
      <table>
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => j ? <td key={j} data-h={head[j]}>{c}</td> : <th key={j} scope="row">{c}</th>)}</tr>)}</tbody>
      </table>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export function Models({ shots }: { shots: Shot[] }) {
  return (
    <section className="gd-m" aria-label="Models">
      {shots.map((s) => (
        <a key={s.href} href={s.href}>
          <img src={s.url} alt={`${s.name}, ${s.kind}`} />
          <b>{s.name}</b>
          <Price slug={s.slug} item={s.item} size={14} />
        </a>
      ))}
    </section>
  );
}
