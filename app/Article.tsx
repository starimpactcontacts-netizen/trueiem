import { Fragment, type ReactNode } from "react";
import { ARTICLE, BODY, CITED, KEY_POINTS, QA, REFS, WORDS } from "@/lib/article";
import { READING } from "@/lib/reading";

const num = (k: string) => CITED.indexOf(k) + 1;
const out = { target: "_blank", rel: "noopener" };

// [[key]] source marks, {label|url} links, **bold** and *italic*.
function rich(t: string): ReactNode {
  return t.split(/(\[\[[\w,]+\]\]|\{[^|}]+\|[^}]+\}|\*\*[^*]+\*\*|\*[^*]+\*)/).map((x, i) => {
    if (x.startsWith("[[")) return <sup key={i}>{x.slice(2, -2).split(",").map((k) => <a key={k} href={`#s-${num(k)}`} aria-label={`Source ${num(k)}`}>{num(k)}</a>)}</sup>;
    if (x.startsWith("{")) { const [label, url] = x.slice(1, -1).split("|"); return <a key={i} href={url} {...(url.startsWith("http") ? out : {})}>{label}</a>; }
    if (x.startsWith("**")) return <strong key={i}>{x.slice(2, -2)}</strong>;
    if (x.startsWith("*") && x.length > 2) return <em key={i}>{x.slice(1, -1)}</em>;
    return <Fragment key={i}>{x}</Fragment>;
  });
}

type Shot = { url: string; name: string; href: string };

function Shop({ shots, title, text }: { shots: Shot[]; title: string; text: string }) {
  return (
    <aside className="art-shop">
      <h2>{title}</h2>
      <p>{text}</p>
      <div className="art-shots">
        {shots.map((s) => <a key={s.href} href={s.href}><img src={s.url} alt={`${s.name}, life-size AI companion figure`} loading="lazy" /><span>{s.name}</span></a>)}
      </div>
      <a className="pdp-btn" href="/#shop">Shop Series 1</a>
    </aside>
  );
}

export default function Article({ shots, lead }: { shots: Shot[]; lead?: Shot }) {
  const papers = READING.reduce((n, g) => n + g.items.length, 0);
  return (
    <article className="art">
      <header className="art-top">
        <p className="art-sec">Eveholm Research</p>
        <h1>{ARTICLE.title}</h1>
        <p className="art-dek">{ARTICLE.dek}</p>
        <p className="art-by">By Eveholm. <time dateTime={ARTICLE.date}>{ARTICLE.dateText}</time>. {Math.round(WORDS / 230)} minute read.</p>
        <p className="art-skip">Just here to buy? <a href="/#shop">See Series 1</a></p>
      </header>
      {lead && <figure className="art-lead"><img src={lead.url} alt={`${lead.name}, a life-size realistic companion figure`} /><figcaption>{lead.name}, a companion figure sold by Eveholm.</figcaption></figure>}
      <div className="art-b">
        <section className="art-key"><h2>In short</h2><ul>{KEY_POINTS.map((k) => <li key={k}>{k}</li>)}</ul></section>
        {BODY.map((b, i) => {
          if ("p" in b) return <p key={i}>{rich(b.p)}</p>;
          if ("h" in b) return <h2 key={i} id={b.id}>{b.h}</h2>;
          if ("list" in b) return <ul key={i}>{b.list.map((x) => <li key={x}>{rich(x)}</li>)}</ul>;
          if ("quote" in b) return <blockquote key={i}><p>“{b.quote}”</p><footer>{rich(b.by)}</footer></blockquote>;
          if ("table" in b) return (
            <figure key={i} className={`art-t c${b.table.head.length}`}>
              <table>
                <thead><tr>{b.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                <tbody>{b.table.rows.map((r) => <tr key={r[0]}>{r.map((c, j) => j ? <td key={j} data-h={b.table.head[j]}>{rich(c)}</td> : <th key={j} scope="row">{rich(c)}</th>)}</tr>)}</tbody>
              </table>
              <figcaption>{b.caption}</figcaption>
            </figure>
          );
          return <p key={i} className="art-in">Realistic, life-size and available today. <a href="/#shop">Shop Series 1</a></p>;
        })}
        <h2 id="questions">Common questions</h2>
        <div className="art-qa">{QA.map((x) => <details key={x.q}><summary>{x.q}</summary><p>{x.a}</p></details>)}</div>
      </div>
      <Shop shots={shots} title="The part that already exists" text="Life-size companion figures in silicone, TPE or both. Plain box, discreet billing, 14-day returns. For adults 18 and over." />
      <section className="art-src">
        <h2 id="sources">Sources</h2>
        <p>The numbers in the article match this list. Eveholm sells companion figures and wrote this article. For some studies we used the published summary, not the full paper. Product details change, so check the maker’s page before you buy. Found a mistake? Write to <a href="mailto:hello@eveholm.com">hello@eveholm.com</a> and we will correct it.</p>
        <ol>{CITED.map((k, i) => { const [pub, title, url, note] = REFS[k]; return <li key={k} id={`s-${i + 1}`}>{pub}. <a href={url} {...out}>{title}</a>{note ? `. ${note}` : ""}</li>; })}</ol>
        <details className="art-read">
          <summary>Further reading: {papers} academic papers and books</summary>
          <p>Published work on dolls, robots and AI companions for readers who want to go deeper. These are not sources for the claims above.</p>
          {READING.map((g) => <div key={g.title}><h3>{g.title}</h3><ul>{g.items.map(([a, t, j, y, d]) => <li key={d}>{a ? `${a}. ` : ""}<a href={`https://doi.org/${d}`} {...out}>{t}</a>{/[?!.]$/.test(t) ? "" : "."} {j}, {y}</li>)}</ul></div>)}
        </details>
      </section>
    </article>
  );
}
