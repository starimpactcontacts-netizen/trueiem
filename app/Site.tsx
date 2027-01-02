"use client";
import { Fragment, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { modelsOf, priceCents, type Doc, type Media, type Product } from "@/lib/content";
import { localText, payLater, planAir, type Quote } from "@/lib/regions";
import Waitlist from "./Waitlist";
import Signup from "./Signup";
import Track from "./Track";
import Made, { Skin } from "./Made";
import Film from "./Film";
import { SOCIALS } from "@/lib/social";
import Assist, { AssistBar } from "./Assist";
import { setBy } from "@/lib/by";
import Cookies from "./Cookies";
import Trust, { TrustStrip } from "./Trust";
import Value from "./Value";
import { AIR, kindOf, local, priced, usd } from "@/lib/pricing";
import { Price, RegionPop, RegionLink, useItemQuote, useQuote, useRegion, setRegion, fmt, money } from "./Region";
import { track as trackEvent } from "@/lib/track";
import Logo from "./Logo";
import BagPanel, { type BagTab } from "./Bag";
import { addToBag, bought, buying, toggleWish, useBag } from "@/lib/bag";
import { setAdult } from "@/lib/adult";
import { faqs, type Faq } from "@/lib/faq";

export type EditKind = "text" | "long" | "media" | "link";
export type EditTarget = { p: string; t: EditKind; list?: string; i?: number };

type Props = { doc: Doc; editing?: boolean; onEdit?: (t: EditTarget) => void; product?: string; canBuy?: boolean; faq?: boolean; article?: ReactNode; thanks?: { ref: string; email: string | null; held?: boolean } };

function ed(editing: boolean | undefined, p: string, t: EditKind, list?: string, i?: number) {
  if (!editing) return {};
  return { "data-p": p, "data-t": t, ...(list ? { "data-list": list, "data-i": String(i) } : {}) };
}

function MediaView({ m, editing, className, alt = "" }: { m: Media; editing?: boolean; className?: string; alt?: string }) {
  if (m?.kind === "video") return <video className={className} src={m.url} autoPlay muted loop playsInline />;
  if (m?.kind === "image") return <img className={className} src={m.url} alt={alt} />;
  return <div className={`${className ?? ""} m-empty`}>{editing && <span>Double-tap to add photo or video</span>}</div>;
}


function HeroReel({ clips, editing, onActive }: { clips: Media[]; editing?: boolean; onActive?: (i: number) => void }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLVideoElement | null)[]>([]);
  const n = clips.length;
  useEffect(() => { onActive?.(active); }, [active, onActive]);
  useEffect(() => {
    const v = refs.current[active];
    const m = clips[active];
    let t: ReturnType<typeof setTimeout> | undefined;
    let armed = false;
    const next = () => setActive((a) => (a + 1) % n);
    const arm = () => {
      if (armed) return;
      armed = true;
      if (t) clearTimeout(t);
      const d = v && isFinite(v.duration) && v.duration > 1.5 ? v.duration : 3.2;
      t = setTimeout(next, (d - 0.45) * 1000);
    };
    if (n === 1) { if (m?.kind === "video" && v) v.play().catch(() => {}); return; }
    if (m?.kind === "video" && v) {
      try { v.currentTime = 0; } catch {}
      v.play().catch(() => {});
      if (v.readyState >= 1) arm();
      else { v.addEventListener("loadedmetadata", arm, { once: true }); t = setTimeout(arm, 1500); }
    } else if (n > 1) t = setTimeout(next, 3000);
    return () => { if (t) clearTimeout(t); v?.removeEventListener("loadedmetadata", arm); };
  }, [active, n, clips]);
  return (
    <>
      {clips.map((m, i) => (
        <div key={i} className={`reel${i === active ? " on" : ""}`}>
          {m?.kind === "video"
            ? <video ref={(el) => { refs.current[i] = el; if (el) { el.muted = true; el.defaultMuted = true; } }} className="fill" src={m.url} poster={m.poster} muted playsInline loop={n === 1} preload="auto" />
            : <MediaView m={m} editing={editing} className="fill" />}
        </div>
      ))}
    </>
  );
}

function HeroOver({ doc, editing }: { doc: Doc; editing?: boolean }) {
  const o = doc.hero.over;
  return (
    <div className="hero-o">
      <h2 {...ed(editing, "hero.over.title", "text")}>{o.title}</h2>
      <p className="hero-o-b" {...ed(editing, "hero.over.body", "long")}>{o.body}</p>
      <div {...ed(editing, "hero.over.cta", "text")}><Waitlist label={o.cta} hero href="/#shop" /></div>
      <p className="hero-o-n" {...ed(editing, "hero.over.note", "text")}>{o.note}</p>
    </div>
  );
}

function Ticker({ items }: { items: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % items.length), 4000);
    return () => clearInterval(t);
  }, [items.length]);
  return (
    <div className="tick" aria-live="polite">
      {items.map((t, k) => (
        <p key={k} className={k === i ? "on" : k === (i - 1 + items.length) % items.length ? "out" : ""} aria-hidden={k !== i}>{t}</p>
      ))}
    </div>
  );
}

function useActive(ref: React.RefObject<HTMLDivElement | null>) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = () => {
      const kids = Array.from(el.children) as HTMLElement[];
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0, d = Infinity;
      kids.forEach((k, i) => { const c = k.offsetLeft + k.offsetWidth / 2; if (Math.abs(c - mid) < d) { d = Math.abs(c - mid); best = i; } });
      setActive(best);
    };
    on();
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  }, [ref]);
  return active;
}

function goTo(el: HTMLDivElement | null, i: number) {
  const k = el?.children[i] as HTMLElement | undefined;
  if (el && k) el.scrollTo({ left: k.offsetLeft - (el.clientWidth - k.offsetWidth) / 2, behavior: "smooth" });
}

function Carousel({ doc, si, editing }: { doc: Doc; si: number; editing?: boolean }) {
  const s = doc.sections[si];
  const ref = useRef<HTMLDivElement>(null);
  const active = Math.min(useActive(ref), s.cards.length - 1);
  const list = `sections.${si}.cards`;
  return (
    <section className="feat">
      <div className="feat-head">
        <p className="kicker" {...ed(editing, `sections.${si}.kicker`, "text", "sections", si)}>{s.kicker}</p>
        <h2 {...ed(editing, `sections.${si}.title`, "text", "sections", si)}>{s.title}</h2>
      </div>
      <div className="rail" ref={ref}>
        {s.cards.map((c, i) => (
          <div className="card" key={i} {...ed(editing, `${list}.${i}.media`, "media", list, i)}>
            <MediaView m={c.media} editing={editing} className="card-m" />
          </div>
        ))}
      </div>
      {s.cards[active] && (
        <p className="cap" {...ed(editing, `${list}.${active}.caption`, "long", list, active)}>{s.cards[active].caption}</p>
      )}
    </section>
  );
}

// A model outside Series 1 has its own section under the hero, and stays out of the collection and the shop grid.
// The model's video in YouTube's own player, like the brand film. Next to it our own copy, for places where YouTube is blocked.
function ModelFilm({ name, yt, label, lazy }: { name: string; yt?: string; label: string; lazy?: boolean }) {
  const rail = useRef<HTMLDivElement>(null), tube = useRef<HTMLIFrameElement>(null), own = useRef<HTMLVideoElement>(null);
  const [back, setBack] = useState(false);
  function moved() {
    const el = rail.current;
    if (el && el.scrollWidth > el.clientWidth) setBack(el.scrollLeft > (el.scrollWidth - el.clientWidth) / 2);
  }
  const was = useRef(false);
  useEffect(() => {
    if (back === was.current) return;
    was.current = back;
    const v = own.current;
    if (!back) { v?.pause(); return; }
    tube.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func: "pauseVideo", args: [] }), "https://www.youtube-nocookie.com");
    // Browsers may refuse sound after a swipe. Then it starts silently, with its own controls.
    if (v) { v.muted = false; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); }
  }, [back]);
  const slide = () => { const el = rail.current; el?.scrollTo({ left: back ? 0 : el.scrollWidth, behavior: "smooth" }); };
  return (
    <div className="mfilm">
      <div className="mfilm-r" ref={rail} onScroll={moved}>
        {yt && <div className="mfilm-s"><iframe ref={tube} loading={lazy ? "lazy" : undefined} src={`https://www.youtube-nocookie.com/embed/${yt}?playsinline=1&rel=0&enablejsapi=1`} title={`${label} video on YouTube`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>}
        <div className="mfilm-s"><video ref={own} src={`/${name}.mp4`} poster={`/${name}.jpg`} controls playsInline preload="none" aria-label={`${label} video`} /></div>
      </div>
      {yt && <button type="button" className="mfilm-t" onClick={slide}>{back ? "Back to the YouTube video" : "In case the YouTube video won’t work, tap here to slide right and view it"}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={back ? { transform: "scaleX(-1)" } : undefined} aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>}
    </div>
  );
}

// The launch offer: what she costs now against her regular price, and for how many orders.
function Offer({ p, name }: { p?: Product; name: string }) {
  const q = useQuote();
  if (!p?.offer || !p.usd) return null;
  const { regular, first, note } = p.offer;
  const at = (usd: number) => (q?.amount && q.currency !== "usd" ? money(q, local(q, usd * 100)) : `$${usd.toLocaleString("en-US")}`);
  const save = q?.amount && q.currency !== "usd" ? money(q, local(q, regular * 100) - local(q, p.usd * 100)) : at(regular - p.usd);
  return (
    <div className="offer">
      <p className="offer-h">{Math.round((1 - p.usd / regular) * 100)}% off {name} for the first {first} orders</p>
      <p>You save {save}. After that she goes to her regular price, {at(regular)}.</p>
      <p>{note}</p>
    </div>
  );
}

function Featured({ doc }: { doc: Doc }) {
  return modelsOf(doc).filter((m) => doc.products?.[m.slug]?.featured).map((m) => {
    const p = doc.products![m.slug], ph = m.photos[0];
    return (
      <Fragment key={m.slug}>
      <section className="fm" aria-label={m.name}>
        <a className="fm-m" href={`/shop/${m.slug}`} tabIndex={-1} aria-hidden>{ph?.kind === "image" && <img src={ph.url} alt="" />}</a>
        <div className="fm-t">
          <h2>Meet {m.short}</h2>
          <p className="fm-b">{p.featured}</p>
          <Price slug={m.slug} item={priced(doc, m.slug)} className="fm-p" size={14} klarna="tile" />
          <Offer p={p} name={m.short} />
          <a className="pdp-btn" href={`/shop/${m.slug}`}>Shop {m.short}</a>
        </div>
      </section>
      {p?.film && <div className="fm-v"><ModelFilm name={p.film} yt={p.youtube} label={m.name} lazy /></div>}
      </Fragment>
    );
  });
}

function Design({ doc, editing }: { doc: Doc; editing?: boolean }) {
  const own = modelsOf(doc).filter((m) => doc.products?.[m.slug]?.featured).map((m) => m.name);
  const d = editing ? doc.design : { ...doc.design, cards: doc.design.cards.filter((c) => !own.includes(c.name)) };
  const ref = useRef<HTMLDivElement>(null);
  const active = Math.min(useActive(ref), d.cards.length - 1);
  const tref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = tref.current;
    const t = box?.children[active] as HTMLElement | undefined;
    if (!box || !t || box.scrollWidth <= box.clientWidth) return;
    box.scrollTo({ left: t.offsetLeft - box.clientWidth / 2 + t.offsetWidth / 2, behavior: "smooth" });
  }, [active]);
  return (
    <section className="feat">
      <div className="feat-head">
        <FillText text={d.title} editing={editing} edp={ed(editing, "design.title", "text") as Record<string, string>} />
        <p className="body" {...ed(editing, "design.body", "long")}>{d.body}</p>
      </div>
      <div className="rail" ref={ref}>
        {d.cards.map((c, i) => (
          <div className="card white" key={i} {...ed(editing, `design.cards.${i}.media`, "media", "design.cards", i)}>
            <MediaView alt={`${c.name}, ${kindOf(doc, modelsOf(doc).find((x) => x.name === c.name)?.slug || "")}`} m={c.media} editing={editing} className="card-m" />
          </div>
        ))}
      </div>
      <div className="thumbs" ref={tref}>
        {d.cards.map((c, i) => (
          <button key={i} className={`thumb${i === active ? " on" : ""}`} onClick={() => goTo(ref.current, i)} aria-label={c.name}>
            {c.media?.kind === "image" ? <img src={c.media.url} alt="" /> : c.media?.kind === "video" ? <video src={c.media.url} muted playsInline /> : <span />}
          </button>
        ))}
      </div>
      {d.cards[active] && (
        <p className="pname" {...ed(editing, `design.cards.${active}.name`, "text", "design.cards", active)}>{d.cards[active].name}</p>
      )}
      <div className="center" {...ed(editing, "design.cta", "text")}>
        <Waitlist label={d.cta} href="/#shop" />
      </div>
    </section>
  );
}

function ProductInfo({ p, base, editing }: { p: Product; base: string; editing?: boolean }) {
  return (
    <div className="pinfo">
      <p className="pinfo-sum" {...ed(editing, `${base}.summary`, "long")}>{p.summary}</p>
      {p.builds?.length > 0 && (
        <div className="pinfo-blk">
          <h3 {...ed(editing, `${base}.buildsTitle`, "text")}>{p.buildsTitle}</h3>
          <ul className="builds">
            {p.builds.map((b, i) => (
              <li key={i}>
                <p className="b-n" {...ed(editing, `${base}.builds.${i}.name`, "text", `${base}.builds`, i)}>{b.name}</p>
                <p className="b-d" {...ed(editing, `${base}.builds.${i}.body`, "long", `${base}.builds`, i)}>{b.body}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
      {p.specs?.length > 0 && (
        <div className="pinfo-blk">
          <h3 {...ed(editing, `${base}.specsTitle`, "text")}>{p.specsTitle}</h3>
          <dl className="pspecs">
            {p.specs.map((x, i) => (
              <div key={i}>
                <dt {...ed(editing, `${base}.specs.${i}.label`, "text", `${base}.specs`, i)}>{x.label}</dt>
                <dd {...ed(editing, `${base}.specs.${i}.value`, "text", `${base}.specs`, i)}>{x.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}

function Shop({ doc, editing }: { doc: Doc; editing?: boolean }) {
  const s = doc.shop;
  const models = modelsOf(doc).filter((x) => editing || !doc.products?.[x.slug]?.featured);
  const [sel, setSel] = useState(0);
  const m = models[Math.min(sel, models.length - 1)];
  if (!m) return null;
  return (
    <section className="shop" id="shop">
      <FillText text={s.title} editing={editing} edp={ed(editing, "shop.title", "text") as Record<string, string>} />
      <p className="shop-run">Series 1 is limited to the first 250 customers.</p>
      <div className="grid">
        {models.map((x, i) => {
          const inner = (
            <>
              <div className="tile-m">{x.photos[0]?.kind === "image" ? <img src={x.photos[0].url} alt={`${x.name}, ${kindOf(doc, x.slug)}`} /> : x.photos[0]?.kind === "video" ? <video src={x.photos[0].url} muted playsInline /> : null}</div>
              <p className="tile-n">{x.name}</p>
              {editing || !s.price ? <p className="tile-p" {...ed(editing, s.price ? "shop.price" : "shop.status", "text")}>{s.price || s.status}</p> : <Price slug={x.slug} item={priced(doc, x.slug)} className="tile-p" size={13} klarna="tile" />}
            </>
          );
          return editing
            ? <button key={x.name} className={`tile${x === m ? " on" : ""}`} onClick={() => setSel(i)} aria-pressed={x === m}>{inner}</button>
            : <a key={x.name} className="tile" href={`/shop/${x.slug}`}>{inner}</a>;
        })}
      </div>
      {editing && (
      <div className="shop-buy">
        <p className="shop-sel">{m.name}</p>
        {s.price && <p className="shop-price" {...ed(editing, "shop.price", "text")}>{s.price}</p>}
        {doc.products?.[m.slug] && <ProductInfo p={doc.products[m.slug]} base={`products.${m.slug}`} editing={editing} />}
        {s.addon && (
          <div className="addon" aria-disabled="true">
            <span className="addon-l">
              <span {...ed(editing, "shop.addon.name", "text")}>{s.addon.name}</span>{" "}
              <span className="addon-pr" {...ed(editing, "shop.addon.price", "text")}>{s.addon.price}</span>
              <span className="addon-st" {...ed(editing, "shop.addon.status", "text")}>{s.addon.status}</span>
            </span>
            <span className="sw" role="switch" aria-checked="false" aria-disabled="true" aria-label={`${s.addon.name}, ${s.addon.status}`} />
          </div>
        )}
        {s.upgrade && (
          <div className="addon">
            <span className="addon-l">
              <span {...ed(editing, "shop.upgrade.name", "text")}>{s.upgrade.name}</span>{" "}
              <span className="addon-pr" {...ed(editing, "shop.upgrade.price", "text")}>{s.upgrade.price}</span>
              <span className="addon-st" {...ed(editing, "shop.upgrade.status", "text")}>{s.upgrade.status}</span>
              <span className="addon-st" {...ed(editing, "shop.upgrade.body", "long")}>{s.upgrade.body}</span>
            </span>
          </div>
        )}
        <p className="body" {...ed(editing, "shop.note", "long")}>{s.note}</p>
        <div className="center" {...ed(editing, "shop.cta", "text")}>
          <Waitlist key={m.slug} label={`${s.cta} ${m.short}`} source={m.slug} />
        </div>
      </div>
      )}
    </section>
  );
}

// Two-tone icons: a soft fill under a thin line, all on the same 24px grid.
const duo = { viewBox: "0 0 24 24", width: 24, height: 24, fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
const soft = { fill: "currentColor", fillOpacity: 0.16, stroke: "none" };
const WhyIcon: Record<string, React.ReactNode> = {
  face: <svg {...duo}><path {...soft} d="M3.5 21c.4-4 3-5.7 6.2-6.2v-2h4.6v2c3.2.5 5.8 2.2 6.2 6.2z" /><path d="M8 8.2C8 5.3 9.6 3 12 3s4 2.3 4 5.2-1.8 5.3-4 5.3-4-2.4-4-5.3zM9.7 12.8v2C6.5 15.3 3.9 17 3.5 21h17c-.4-4-3-5.7-6.2-6.2v-2" /></svg>,
  wave: <svg {...duo}><path {...soft} d="M3 5.5A2.5 2.5 0 015.5 3h13A2.5 2.5 0 0121 5.5v9a2.5 2.5 0 01-2.5 2.5H12l-4.5 4v-4h-2A2.5 2.5 0 013 14.5z" /><path d="M3 5.5A2.5 2.5 0 015.5 3h13A2.5 2.5 0 0121 5.5v9a2.5 2.5 0 01-2.5 2.5H12l-4.5 4v-4h-2A2.5 2.5 0 013 14.5zM8.5 8.8v2.4M12 7v6M15.5 8.8v2.4" /></svg>,
  sliders: <svg {...duo}><path {...soft} d="M12 10.5l8.3 5.6c1.3.9.7 2.9-.9 2.9H4.6c-1.6 0-2.2-2-.9-2.9z" /><path d="M9.7 6.3A2.3 2.3 0 1112 8.6v1.9l8.3 5.6c1.3.9.7 2.9-.9 2.9H4.6c-1.6 0-2.2-2-.9-2.9L12 10.5" /></svg>,
  bell: <svg {...duo}><path {...soft} d="M3.5 7.5L12 12v9.5l-8.5-4.7z" /><path d="M12 2.5l8.5 5v9.3L12 21.5l-8.5-4.7V7.5zM3.5 7.5L12 12l8.5-4.5M12 12v9.5" /></svg>,
};

function FillText({ text, className, editing, edp }: { text: string; className?: string; editing?: boolean; edp?: Record<string, string> }) {
  const words = text.replace(/\|/g, " ").split(/\s+/).filter(Boolean);
  const ref = useRef<HTMLHeadingElement>(null);
  const [lit, setLit] = useState(editing ? words.length : 0);
  useEffect(() => {
    const el = ref.current;
    if (!el || editing) { setLit(words.length); return; }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setLit(words.length); return; }
    const on = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (vh * 0.4)));
      setLit(Math.round(p * words.length));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [words.length, editing]);
  return (
    <h2 ref={ref} className={`fillt${className ? " " + className : ""}`} {...(edp || {})}>
      {words.map((t, i) => <span key={i} className={i < lit ? "on" : ""}>{t}{i < words.length - 1 ? " " : ""}</span>)}
    </h2>
  );
}

function Why({ doc, editing }: { doc: Doc; editing?: boolean }) {
  const w = doc.why;
  const faces = (w.faces?.length ? w.faces : modelsOf(doc).map((x) => x.photos[0])).filter((p) => p?.kind === "image");
  return (
    <section className="why" id="why">
      {faces.length > 0 && (
        <div className="faces" aria-hidden>
          {faces.map((p, i) => <span key={i} style={{ backgroundImage: `url(${p!.url})`, ["--i" as string]: i }} />)}
        </div>
      )}
      <FillText text={w.title} className="why-t" editing={editing} edp={ed(editing, "why.title", "long") as Record<string, string>} />
      <div className="why-items">
        {w.items.map((it, i) => (
          <div key={i} className="why-i">
            {WhyIcon[it.icon] || WhyIcon.wave}
            <h3 {...ed(editing, `why.items.${i}.title`, "text", "why.items", i)}>{it.title}</h3>
            <p {...ed(editing, `why.items.${i}.body`, "long", "why.items", i)}>{it.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Demos({ doc, editing }: { doc: Doc; editing?: boolean }) {
  const d = doc.demos;
  if (!editing && !d.items.some((x) => x.media)) return null;
  const items = editing ? d.items : d.items.filter((x) => x.media);
  return (
    <section className="demos">
      <div className="feat-head">
        <FillText text={d.title} editing={editing} edp={ed(editing, "demos.title", "text") as Record<string, string>} />
        {(d.body || editing) && <p className="body" {...ed(editing, "demos.body", "long")}>{d.body || "Add a line about the demos."}</p>}
      </div>
      <div className={`demo-row n${Math.min(items.length, 3)}`}>
        {items.map((x) => {
          const i = d.items.indexOf(x);
          return (
            <figure key={i}>
              <div className="demo-m" {...ed(editing, `demos.items.${i}.media`, "media", "demos.items", i)}>
                <MediaView m={x.media} editing={editing} className="card-m" />
              </div>
              {(x.caption || editing) && <figcaption {...ed(editing, `demos.items.${i}.caption`, "text", "demos.items", i)}>{x.caption || "Caption"}</figcaption>}
            </figure>
          );
        })}
      </div>
    </section>
  );
}

function Specs({ doc, editing }: { doc: Doc; editing?: boolean }) {
  const s = doc.specs;
  const [open, setOpen] = useState(false);
  return (
    <section className="specs" id="specs">
      <FillText text={s.title} editing={editing} edp={ed(editing, "specs.title", "text") as Record<string, string>} />
      <p className="body" {...ed(editing, "specs.body", "long")}>{s.body}</p>
      <dl>
        {s.items.map((it, i) => (
          <div key={i} className="spec">
            <dt {...ed(editing, `specs.items.${i}.value`, "text", "specs.items", i)}>{it.value}</dt>
            <dd {...ed(editing, `specs.items.${i}.label`, "text", "specs.items", i)}>{it.label}</dd>
          </div>
        ))}
      </dl>
      <div className="center">
        <button className="more" onClick={() => setOpen(!open)} {...ed(editing, "specs.moreLabel", "text")}>
          {s.moreLabel}
          <svg width="14" height="14" viewBox="0 0 14 14" style={{ transform: open ? "rotate(180deg)" : "none" }}><path d="M2 5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
        </button>
      </div>
      {(open || editing) && <p className="body more-body" {...ed(editing, "specs.more", "long")}>{s.more}</p>}
    </section>
  );
}

// The model price in USD cents, used to convert amounts in the answers.
const BasePrice = createContext(0);

function Acc({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`acc${open ? " open" : ""}`}>
      <button className="acc-h" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{title}</span>
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M1 7h12" stroke="currentColor" strokeWidth="1.3" />{!open && <path d="M7 1v12" stroke="currentColor" strokeWidth="1.3" />}</svg>
      </button>
      <div className="acc-b" hidden={!open}>{children}</div>
    </div>
  );
}

// Answers are plain text; the contact address becomes a link.
function Answer({ text }: { text: string }) {
  return <p>{text.split(/(hello@eveholm\.com)/).map((t, i) => i % 2 === 0 ? t : <a key={i} href={`mailto:${t}`}>{t}</a>)}</p>;
}

function FaqList({ items }: { items: Faq[] }) {
  const quote = useQuote();
  const base = useContext(BasePrice);
  return <div className="accs">{items.map((x) => <Acc key={x.q} title={x.q}><Answer text={localText(x.a, quote, base)} /></Acc>)}</div>;
}

function FaqHome({ doc }: { doc: Doc }) {
  return (
    <section className="faq" id="faq">
      <FillText text="Questions, answered" />
      <FaqList items={faqs(doc).flatMap((g) => g.items).filter((x) => x.home)} />
      <div className="center"><a className="more" href="/faq">See all questions</a></div>
    </section>
  );
}

function FaqPage({ doc }: { doc: Doc }) {
  return (
    <section className="faq faq-p">
      <h1>AI companion dolls: your questions, answered</h1>
      <p className="faq-in">What they are, what they cost, how they arrive and how to look after one.</p>
      <TrustStrip />
      {faqs(doc).map((g) => <div key={g.title} className="faq-g"><h2>{g.title}</h2><FaqList items={g.items} /></div>)}
      <div className="center"><a className="pdp-btn" href="/#shop">Shop now</a></div>
    </section>
  );
}

type Kind = "plan" | "buy" | "crypto" | "reserve";
function Buy({ slug, quote, build, label, delivery, crypto, onAdd, hold }: { slug: string; hold?: string; quote: Quote | null; build?: string; label: string; delivery: "sea" | "air"; crypto?: { address: string; network?: string; coin?: string }; onAdd?: () => void }) {
  const region = useRegion();
  const [busy, setBusy] = useState<"" | Kind>("");
  // Coming back from Stripe or Klarna with the browser's back button: make the buttons usable again.
  useEffect(() => {
    const back = (e: PageTransitionEvent) => { if (e.persisted) setBusy(""); };
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, []);
  // plan: checkout with Klarna only, in the currency Klarna works in for this shopper.
  function go(kind: Kind) {
    const plan = kind === "plan";
    setAdult(); // The line above the buttons says that buying confirms it.
    // Klarna only takes the shopper's own currency. With EU picked, one tap still works:
    // the page switches to that currency while checkout opens, so the amounts match.
    const country = (plan && quote?.home) || region;
    if (country !== region) setRegion(country, false);
    setBusy(kind);
    trackEvent(kind === "crypto" ? "crypto_start" : plan ? "plan_click" : kind === "reserve" ? "reserve_click" : "buy_click", { model: slug, build });
    // Keep it in the bag until it is paid for, so leaving checkout never loses it.
    addToBag({ slug, build: build || "", delivery: delivery === "air" ? "air" : "sea" });
    buying({ slug, build: build || "" });
    window.location.href = `/checkout?${new URLSearchParams({ model: slug, build: build || "", delivery, country, ...(plan ? { plan: "1", ...(region === "EU" && country !== region ? { eu: "1" } : {}) } : kind === "crypto" ? { pay: "crypto" } : kind === "reserve" ? { reserve: "1" } : {}) })}`;
  }
  return (
    <div className="buy">
      <p className="age">By buying, you confirm you are 18 or older and agree to our <a href="/terms" target="_blank">terms of sale</a>.</p>
      {!!quote?.month && (delivery === "sea" || planAir(quote)) && (
        <button type="button" className="pdp-btn pdp-btn2" onClick={() => go("plan")} disabled={!!busy}>{busy === "plan" ? "Opening checkout…" : `Payment plan · from ${money(quote, delivery === "air" ? Math.round((quote.month * (quote.amount + (quote.air || 0))) / quote.amount) : quote.month)}/mo`}</button>
      )}
      {payLater(quote) && (
        <button type="button" className="pdp-btn pdp-btn2" onClick={() => go("plan")} disabled={!!busy}>{busy === "plan" ? "Opening checkout…" : "Pay in 30 days with Klarna"}</button>
      )}
      <button type="button" className="pdp-btn" onClick={() => go("buy")} disabled={!!busy}>{busy === "buy" ? "Opening checkout…" : label}</button>
      {hold && <button type="button" className="pdp-btn pdp-btn2" onClick={() => go("reserve")} disabled={!!busy}>{busy === "reserve" ? "Opening checkout…" : `Reserve for ${hold}`}</button>}
      {hold && <p className="pdp-note buy-h">Holds your spot and today&apos;s price for as long as you need. It comes off the total, and it&apos;s refundable until you pay the rest.</p>}
      {onAdd && <button type="button" className="pdp-btn pdp-btn2" onClick={onAdd} disabled={!!busy}>Add to bag</button>}
      {crypto?.address && (
        <button type="button" className="pdp-btn pdp-btn2" onClick={() => go("crypto")} disabled={!!busy}>{busy === "crypto" ? "Opening checkout…" : `Pay with crypto (${crypto.coin || "USDT"})`}</button>
      )}
      <p className="pdp-note">Secure card checkout by Stripe{crypto?.address ? `, or pay with ${crypto.coin || "USDT"} for full privacy` : ""}.</p>
    </div>
  );
}

function ItemBuy({ doc, ...b }: { doc: Doc; build: string } & Omit<Parameters<typeof Buy>[0], "quote" | "build">) {
  return <Buy {...b} quote={useItemQuote(b.slug, priced(doc, b.slug, b.build))} />;
}

function Privacy({ billing, coin }: { billing: string; coin?: string }) {
  const items = [
    { t: "Discreet billing", b: `Your card statement shows only ${billing}. Nothing about the product.` },
    { t: "Plain packaging", b: "One unmarked, reinforced box with no logos, product names or pictures on the outside." },
    { t: "Quiet emails", b: "Receipts and shipping emails list only the model name and your order number." },
    { t: "Your data stays yours", b: "We never sell your details. Stripe handles card payments, so we never see your card number." },
    ...(coin ? [{ t: `Pay with ${coin}`, b: `Prefer nothing on your bank statement at all? Pay with ${coin} instead of a card.` }] : []),
  ];
  return (
    <div className="priv">
      <h2>Private from start to finish</h2>
      <ul>
        {items.map((x) => <li key={x.t}><p className="priv-t">{x.t}</p><p className="priv-b">{x.b}</p></li>)}
      </ul>
    </div>
  );
}

function Thanks({ doc, t }: { doc: Doc; t: { ref: string; email: string | null; held?: boolean } }) {
  if (t.held) return (
    <section className="thanks">
      <h1>You&apos;re reserved.</h1>
      <p className="thanks-ref">Order {t.ref}</p>
      <p>Your spot and today&apos;s price are held for you. We sent {t.email || "your email"} a link to pay the rest whenever you&apos;re ready.</p>
      <p>Changed your mind before then? Email <a href="mailto:hello@eveholm.com">hello@eveholm.com</a> and we refund it. {doc.shop.billingName || "EVEHOLM"} is all your card statement shows.</p>
      <a href="/" className="pdp-btn thanks-btn">Continue browsing</a>
    </section>
  );
  return (
    <section className="thanks">
      <h1>Thank you. Your order is in.</h1>
      <p className="thanks-ref">Order {t.ref}</p>
      <p>{t.email ? `A receipt is on its way to ${t.email}.` : "A receipt is on its way to your email."} We email you again with tracking as soon as your order ships.</p>
      <p>Your card statement shows only {doc.shop.billingName || "EVEHOLM"}, and your order arrives in one plain, unmarked box.</p>
      <a href="/" className="pdp-btn thanks-btn">Continue browsing</a>
      <a href="#track" className="tagain">Track your order</a>
    </section>
  );
}

function ProductPage({ doc, slug, canBuy, onBag }: { doc: Doc; slug: string; canBuy?: boolean; onBag: () => void }) {
  const models = modelsOf(doc);
  const m = models.find((x) => x.slug === slug) || models[0];
  const p = doc.products?.[m.slug];
  const s = doc.shop;
  const rail = useRef<HTMLDivElement>(null);
  const active = useActive(rail);
  const [build, setBuild] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const cta = useRef<HTMLDivElement>(null);
  const text = [p?.builds?.[build]?.name, ...(p?.options || []).map((o, i) => o.choices[picks[i] || 0]?.add)].filter(Boolean).join(", ");
  const item = priced(doc, m.slug, text);
  const quote = useItemQuote(m.slug, item);
  const plus = (n: number) => `+${quote?.amount && quote.currency !== "usd" ? money(quote, local(quote, n * 100)) : usd(n * 100)}`;
  const [ship, setShip] = useState<"sea" | "air">("sea");
  const airPrice = quote?.air ? money(quote, quote.air) : "$450";
  const total = ship === "air" ? (quote?.amount && quote.currency !== "usd" ? money(quote, quote.amount + (quote.air || 0)) : usd(item.total + AIR)) : fmt(quote, item.usd);
  // Links can preselect options: /shop/ruby?build=Hybrid&delivery=air
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const from = priced(doc, m.slug, q.get("build") || "");
    setBuild(from.base); setPicks(from.picks);
    if (q.get("delivery") === "air") setShip("air");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [stick, setStick] = useState(false);
  useEffect(() => {
    const el = cta.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setStick(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const liked = useBag().wish.includes(m.slug);
  const add = () => { addToBag({ slug: m.slug, build: text, delivery: ship }); trackEvent("bag_add", { model: m.slug, build: text }); onBag(); };
  const others = models.filter((x) => x !== m);
  const delivery = p?.specs.find((x) => /deliver/i.test(x.label))?.value;
  const photos = m.photos.filter((x): x is NonNullable<Media> => !!x && (x.kind === "image" || x.kind === "video"));
  return (
    <section className="pdp">
      {p?.film && <ModelFilm name={p.film} yt={p.youtube} label={m.name} />}
      <div className="pdp-g" ref={rail}>
        {photos.map((ph, i) => (
          <div key={i} className="pdp-s">{ph.kind === "image" ? <img src={ph.url} alt={`${m.name}, ${p?.kind || "life-size companion doll"}, photo ${i + 1}`} /> : <video src={ph.url} muted playsInline autoPlay loop />}</div>
        ))}
      </div>
      {photos.length > 1 && (
        <div className="pdp-dots" aria-hidden>
          {photos.map((_, i) => <button key={i} className={i === active ? "on" : ""} tabIndex={-1} onClick={() => goTo(rail.current, i)} />)}
        </div>
      )}
      <div className="pdp-in">
        <div className="pdp-top">
          <div>
            <h1 className="pdp-n">{m.name}</h1>
            {p?.listed && <p className="pdp-l">{p.listed}</p>}
            {p?.maker && <p className="pdp-l pdp-l2">{p.maker}</p>}
            {s.price ? <Price slug={m.slug} item={item} className="pdp-p" size={16} klarna /> : <p className="pdp-p">{s.status}</p>}
          </div>
          <div className="pdp-r">
            {p?.builds?.length ? <p className="pdp-b">{p.builds[build]?.name}</p> : null}
            <button type="button" className={`pdp-w${liked ? " on" : ""}`} aria-pressed={liked} aria-label={liked ? "Remove from wishlist" : "Add to wishlist"} onClick={() => toggleWish(m.slug)}><svg width="22" height="22" viewBox="0 0 24 24" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"><path d="M12 20.2S3.6 15.4 3.6 9.3A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.4 2.6c0 6.1-8.4 10.9-8.4 10.9z" /></svg></button>
          </div>
        </div>
        {(p?.builds?.length || 0) > 1 && p ? (
          <div className="pdp-opts" role="radiogroup" aria-label={p.buildsTitle}>
            {p.builds.map((b, i) => (
              <button key={i} role="radio" aria-checked={i === build} className={i === build ? "on" : ""} onClick={() => setBuild(i)}>{b.name}</button>
            ))}
          </div>
        ) : null}
        <Offer p={p} name={m.short} />
        {p?.options?.map((o, i) => {
          const on = o.choices[picks[i] || 0];
          return (
            <div key={o.title} className="opt">
              <p className="opt-h" id={`opt-${i}`}><span>{o.title}</span>{on?.add && on.usd ? <span>{plus(on.usd)}</span> : null}</p>
              <div className="pdp-opts" role="radiogroup" aria-labelledby={`opt-${i}`}>
                {o.choices.map((c, j) => (
                  <button key={c.label} type="button" role="radio" aria-checked={c === on} className={c === on ? "on" : ""} onClick={() => setPicks(p.options!.map((_, n) => (n === i ? j : picks[n] || 0)))}>
                    {c.iris && <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><circle cx="8" cy="8" r="7.5" fill={c.iris} /><ellipse cx="8" cy="8" rx={c.slit ? 1.3 : 3} ry={c.slit ? 5.6 : 3} fill="#111" /></svg>}{c.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        {!item.own && <p className="pdp-run">Series 1 is limited to the first 250 customers.<br />Height can be customized from 160 to 170 cm. <a href={`mailto:hello@eveholm.com?subject=${encodeURIComponent(`Custom height for ${m.short}`)}`}>Email us before you order</a>.</p>}
        {!item.own && s.upgrade && (
          <div className="addon">
            <span className="addon-l">
              <span>{s.upgrade.name}</span> <span className="addon-pr">{s.upgrade.price}</span>
              <span className="addon-st">{s.upgrade.status}</span>
              <details className="addon-d"><summary>What it does</summary><p>{s.upgrade.body}</p></details>
            </span>
            <span className="sw" role="switch" aria-checked="false" aria-disabled="true" aria-label={`${s.upgrade.name}, ${s.upgrade.status}`} />
          </div>
        )}
        {!item.own && s.addon && (
          <div className="addon" aria-disabled="true">
            <span className="addon-l">
              <span>{s.addon.name}</span> <span className="addon-pr">{s.addon.price}</span>
              <span className="addon-st">{s.addon.status}</span>
            </span>
            <span className="sw" role="switch" aria-checked="false" aria-disabled="true" aria-label={`${s.addon.name}, ${s.addon.status}`} />
          </div>
        )}
        <div className="pdp-cta" ref={cta} id="buy">
          {canBuy
            ? <>
                <div className="ship" role="radiogroup" aria-label="Delivery">
                  <button type="button" role="radio" aria-checked={ship === "sea"} className={ship === "sea" ? "on" : ""} onClick={() => setShip("sea")}><span>By sea<small>3–4 weeks</small></span><span>Free</span></button>
                  <button type="button" role="radio" aria-checked={ship === "air"} className={ship === "air" ? "on" : ""} onClick={() => setShip("air")}><span>Air freight<small>2–3 weeks</small></span><span>+{airPrice}</span></button>
                  <p>Customized orders can take longer than stated due to production time.</p>
                </div>
                <Buy slug={m.slug} quote={quote} build={text} label={`Buy now${s.price ? ` · ${total}` : ""}`} delivery={ship} crypto={s.crypto} onAdd={add} hold={p?.reserve ? plus(p.reserve).slice(1) : undefined} />
                <Trust crypto={!!s.crypto?.address} />
              </>
            : <>
                <Waitlist key={m.slug} label={`${s.cta} ${m.short}`} source={m.slug} block />
                <p className="pdp-note">{s.note.replace(/^pick your model and join the waitlist\.\s*/i, "")}</p>
              </>}
        </div>
        {item.own && canBuy && <Signup source={m.slug} />}
        <Privacy billing={s.billingName || "EVEHOLM"} coin={s.crypto?.address ? s.crypto.coin || "USDT" : undefined} />
        {!item.own && <Skin compact ruby={m.slug === "ruby" ? null : undefined} />}
        <Made compact name={m.short} />
        <div className="accs">
          <Acc title="Shipping and delivery">
            <p>Ships discreetly in one unmarked, reinforced parcel.{delivery && /\d/.test(delivery) ? ` Parcel size ${delivery.replace(/^.*?(\d)/, "$1")}.` : ""}</p>
            {canBuy
              ? <p>By sea takes 3–4 weeks and is free. Air freight takes 2–3 weeks and costs {airPrice}. You get an email with tracking as soon as your order ships.</p>
              : <p>Orders are not open yet. Join the waitlist to hear first when they open, along with shipping times and costs for your country.</p>}
          </Acc>
          {canBuy && (
            <Acc title="Returns">
              <p>You have 14 days from the day your order arrives to return it. Email <a href="mailto:hello@eveholm.com">hello@eveholm.com</a> with your order number and we send you the return details.</p>
            </Acc>
          )}
          {p && (
            <Acc title="Details">
              <p>{p.summary}</p>
              <ul className="acc-l">
                {p.builds.map((b, i) => <li key={i}><b>{b.name}.</b> {b.body}</li>)}
              </ul>
            </Acc>
          )}
          {p && (
            <Acc title="Size and specifications">
              <dl className="pspecs">
                {p.specs.map((x, i) => <div key={i}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}
              </dl>
            </Acc>
          )}
          <Acc title="Safety and privacy">
            <ul className="acc-l">
              <li><b>Lifting.</b> She is heavy. Plan for two people to lift the parcel.</li>
              <li><b>Cleaning.</b> Wash before first use and after every use, and dry her fully.</li>
              <li><b>Lubricant.</b> Water-based only.</li>
              <li><b>Privacy.</b> Plain box, neutral card statement, and we never sell your data.</li>
            </ul>
            <p><a href="/specs-safety">Read the full specs and safety page</a></p>
          </Acc>
        </div>
        <div className="pdp-faq">
          <h2>Questions about {m.short}</h2>
          <FaqList items={faqs(doc).flatMap((g) => g.items).filter((x) => x.product && !(item.own && x.series))} />
          <a href="/faq">See all questions</a>
        </div>
        {!item.own && <div className="pdp-about">
          <h2>{doc.design.title}</h2>
          <p>{doc.design.body}</p>
        </div>}
        {others.length > 0 && (
          <div className="pdp-more">
            <h2>More from Eveholm</h2>
            <div className="grid">
              {others.map((x) => (
                <a key={x.slug} className="tile" href={`/shop/${x.slug}`}>
                  <div className="tile-m">{x.photos[0]?.kind === "image" ? <img src={x.photos[0].url} alt={`${x.name}, ${kindOf(doc, x.slug)}`} /> : null}</div>
                  <p className="tile-n">{x.name}</p>
                  {s.price ? <Price slug={x.slug} item={priced(doc, x.slug)} className="tile-p" size={13} klarna="tile" /> : <p className="tile-p">{s.status}</p>}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className={`pdp-stick${stick ? " on" : ""}`} aria-hidden={!stick}>
        <a href="#buy" className="pdp-btn" tabIndex={stick ? 0 : -1}>{canBuy ? `Buy now${s.price ? ` · ${total}` : ""}` : `${s.cta} ${m.short}`}</a>
      </div>
    </section>
  );
}

function Menu({ open, onClose, doc, home, onTrack, onChat }: { open: boolean; onClose: () => void; doc: Doc; home: boolean; onTrack: () => void; onChat: () => void }) {
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (open) {
      setMounted(true);
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
      window.addEventListener("keydown", esc);
      return () => { cancelAnimationFrame(r); document.body.style.overflow = prev; window.removeEventListener("keydown", esc); };
    }
    setShown(false);
    const t = setTimeout(() => setMounted(false), 320);
    return () => clearTimeout(t);
  }, [open, onClose]);
  if (!mounted) return null;
  const pre = home ? "" : "/";
  const chev = <svg className="mn-c" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 5l7 7-7 7" /></svg>;
  const rows: { label: string; href: string }[] = [
    ...modelsOf(doc).map((m) => ({ label: m.name, href: `/shop/${m.slug}` })),
    { label: "Shop", href: `${pre}#shop` },
    { label: "Why Eveholm", href: `${pre}#why` },
    { label: "Specifications", href: `${pre}#specs` },
    { label: "FAQ", href: "/faq" },
    { label: "Research", href: "/research/ai-sex-robots-2027" },
  ];
  let i = 0;
  return (
    <div className={`mn${shown ? " in" : ""}`} role="dialog" aria-modal="true" aria-label="Menu">
      <div className="mn-top">
        <button type="button" className="mn-x" aria-label="Close menu" onClick={onClose}>{Icon.x}</button>
      </div>
      <nav className="mn-list">
        {rows.map((r) => <a key={r.label} href={r.href} onClick={onClose} style={{ ["--d" as string]: i++ }}>{r.label}{chev}</a>)}
      </nav>
      <div className="mn-foot">
        <button type="button" onClick={onTrack} style={{ ["--d" as string]: i++ }}>{Icon.user}<span>Track your order</span>{chev}</button>
        <button type="button" onClick={onChat} style={{ ["--d" as string]: i++ }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 5h16v11H9l-5 4z" /></svg><span>Chat with us</span>{chev}</button>
        <a href="mailto:hello@eveholm.com" style={{ ["--d" as string]: i++ }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="5" width="18" height="14" rx="1.5" /><path d="M3.5 6l8.5 7 8.5-7" /></svg><span>Contact<small>hello@eveholm.com</small></span></a>
      </div>
    </div>
  );
}

const Icon = {
  menu: <svg className="ic" width="16" height="20" viewBox="0 0 16 20" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M0 7.2h16M0 14.2h16" /></svg>,
  search: <svg className="ic" width="17" height="20" viewBox="0 0 17 20" fill="none" stroke="currentColor" strokeWidth="1.3"><circle cx="6.8" cy="8" r="6.1" /><path d="M10.7 12.7l5.6 6.7" /></svg>,
  user: <svg className="ic" width="18" height="20" viewBox="0 0 18 20" fill="none" stroke="currentColor" strokeWidth="1.3"><circle cx="9" cy="6" r="4.5" /><path d="M.65 19.35C.65 14.2 4.4 10.5 9 10.5s8.35 3.7 8.35 8.85z" /></svg>,
  bag: (n: number) => <svg className="ic" width="16" height="20" viewBox="0 0 16 20" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M.65 5.2h14.7v14.15H.65zM4.6 5.2V4a3.4 3.4 0 016.8 0v1.2" /><text x="8" y="15.6" textAnchor="middle" fontSize="9" fontWeight="600" fill="currentColor" stroke="none">{n > 9 ? "9+" : n}</text></svg>,
  x: <svg width="18" height="18" viewBox="0 0 18 18"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.4" /></svg>,
};


// Every price written in the site's texts, in the shopper's currency. shop.price stays in USD: Price converts it.
function localDoc(doc: Doc, q: Quote | null): Doc {
  const base = priceCents(doc.shop.price) || 0;
  const walk = (v: unknown): unknown => typeof v === "string" ? localText(v, q, base) : Array.isArray(v) ? v.map(walk) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)])) : v;
  const out = walk(doc) as Doc;
  return { ...out, shop: { ...out.shop, price: doc.shop.price } };
}

export default function Site({ doc: source, editing, onEdit, product, canBuy, faq, article, thanks }: Props) {
  const sub = !!(product || faq || article);
  const quote = useQuote();
  const doc = useMemo(() => (editing ? source : localDoc(source, quote)), [source, editing, quote]);
  const [bar, setBar] = useState(true);
  const [menu, setMenu] = useState(false);
  const [solid, setSolid] = useState(false);
  const [track, setTrack] = useState(false);
  const [chat, setChat] = useState(false);
  const [bagTab, setBagTab] = useState<BagTab | null>(null);
  const closeBag = useCallback(() => setBagTab(null), []);
  const bagged = useBag().bag;
  const inBag = useMemo(() => { const known = modelsOf(source).map((m) => m.slug); return bagged.filter((x) => known.includes(x.slug)).length; }, [bagged, source]);
  const closeMenu = useCallback(() => setMenu(false), []);
  useEffect(() => {
    if (editing) return;
    trackEvent("pageview");
    // Arrived through a creator's link. The address is tidied so the code isn't shared on by accident.
    const at = new URL(location.href), by = at.searchParams.get("by") || "";
    if (/^[A-Z0-9]{3,20}$/.test(by)) { setBy(by); trackEvent("creator_visit", { code: by }); at.searchParams.delete("by"); history.replaceState(null, "", at.pathname + at.search + at.hash); }
    if (product) trackEvent("product_view", { model: product });
    if (thanks) { try { sessionStorage.removeItem("eve_checkout"); } catch {} trackEvent(thanks.held ? "reserve_paid" : "purchase", { ref: thanks.ref }); bought(); }
  }, [editing, product, thanks]);
  const closeTrack = useCallback(() => { setTrack(false); if (location.hash === "#track") history.replaceState(null, "", location.pathname + location.search); }, []);
  useEffect(() => {
    const h = () => { if (location.hash === "#track") setTrack(true); };
    h(); window.addEventListener("hashchange", h);
    return () => window.removeEventListener("hashchange", h);
  }, []);
  useEffect(() => {
    const on = () => {
      const h = document.querySelector(".hero-m") as HTMLElement | null;
      const nav = document.querySelector(".nav") as HTMLElement | null;
      setSolid(!h || (!!nav && h.getBoundingClientRect().bottom <= nav.offsetHeight));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);
  useEffect(() => {
    // Automated browsers (AI agents) skip the scroll reveal, so full-page screenshots show everything.
    if (editing || navigator.webdriver || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const sel = ".feat-head .body, .rail, .thumbs, .pname, .feat .center, .grid .tile, .shop-buy, .why .faces, .why-i, .demo-row figure, .specs dl .spec, .specs .center, .fine p, .foot-links a, .foot-social, .pdp .accs, .faq .center, .pdp-about, .pdp-more .tile";
    const vh = window.innerHeight;
    const els = Array.from(document.querySelectorAll<HTMLElement>(sel)).filter((el) => el.getBoundingClientRect().top > vh * 0.92);
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach((el) => {
      const sib = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
      el.style.transitionDelay = `${Math.min(sib % 4, 3) * 90}ms`;
      el.classList.add("rv");
      io.observe(el);
    });
    return () => io.disconnect();
  }, [editing, product]);
  const [reelIdx, setReelIdx] = useState(0);
  const last = useRef<{ el: Element | null; t: number }>({ el: null, t: 0 });

  function onClickCapture(e: React.MouseEvent) {
    if (!editing) return;
    const el = (e.target as Element).closest("[data-p]");
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    const now = Date.now();
    if (last.current.el === el && now - last.current.t < 450) {
      last.current = { el: null, t: 0 };
      const d = (el as HTMLElement).dataset;
      onEdit?.({ p: d.p!, t: d.t as EditKind, list: d.list, i: d.i ? Number(d.i) : undefined });
    } else last.current = { el, t: now };
  }

  const joinHref = product ? "#buy" : "#join";
  return (
    <BasePrice.Provider value={priceCents(source.shop.price) || 0}>
    <div className={`site${editing ? " editing" : ""}`} onClickCapture={onClickCapture}>
      {bar && doc.announce && (
        <div className="announce">
          {editing
            ? <p {...ed(editing, "announce", "text")}>{doc.announce}</p>
            : <Ticker items={doc.announce.split("|").map((t) => t.trim()).filter(Boolean)} />}
          <button aria-label="Close" onClick={() => setBar(false)}>{Icon.x}</button>
        </div>
      )}
      <header className={`nav${solid ? " solid" : ""}`}>
        <div className="nav-l">
          <button aria-label="Menu" onClick={() => setMenu(true)}>{Icon.menu}</button>
          <button aria-label="Search" onClick={() => setMenu(true)}>{Icon.search}</button>
        </div>
        <a href="/" className="logo" aria-label={doc.brand} {...ed(editing, "logo", "media")}>{doc.logo ? <img src={doc.logo.url} alt={doc.brand} /> : <Logo />}</a>
        <div className="nav-r">
          <a href="/account" aria-label="Account">{Icon.user}</a>
          <button type="button" aria-label={`Bag, ${inBag} ${inBag === 1 ? "item" : "items"}`} aria-haspopup="dialog" onClick={() => setBagTab("bag")}>{Icon.bag(inBag)}</button>
        </div>
      </header>

      <Menu open={menu} onClose={closeMenu} doc={doc} home={!sub && !thanks} onTrack={() => { setMenu(false); setTrack(true); }} onChat={() => { setMenu(false); setChat(true); }} />

      <BagPanel tab={bagTab} onTab={setBagTab} onClose={closeBag} onMenu={() => { setBagTab(null); setMenu(true); }} doc={doc} icons={Icon}
        buy={(x, total) => <ItemBuy doc={doc} slug={x.slug} build={x.build} delivery={x.delivery} label={`Check out · ${total}`} crypto={doc.shop.crypto} />} />

      <main>
        {thanks ? <Thanks doc={doc} t={thanks} /> : product ? <ProductPage doc={doc} slug={product} canBuy={canBuy} onBag={() => setBagTab("bag")} /> : faq ? <FaqPage doc={source} /> : article ? article : <>
        <section className="hero">
          {doc.hero.clips?.length ? (
            <div className="hero-m" {...ed(editing, `hero.clips.${reelIdx}`, "media", "hero.clips", reelIdx)}>
              <HeroReel clips={doc.hero.clips} editing={editing} onActive={setReelIdx} />
              <HeroOver doc={doc} editing={editing} />
            </div>
          ) : (
            <div className="hero-m" {...ed(editing, "hero.media", "media")}>
              <MediaView alt="Eveholm AI companion doll" m={doc.hero.media} editing={editing} className="fill" />
              <HeroOver doc={doc} editing={editing} />
            </div>
          )}
          <div className="hero-t" id="join">
            <h1 {...ed(editing, "hero.title", "text")}>{doc.hero.title}</h1>
            <p className="hero-sub" {...ed(editing, "hero.sub", "text")}>
              {doc.hero.sub.split("|").map((t, i) => (
                <span key={i} className={i ? "by by-b" : "by"}>{i > 0 && <i className="by-div" aria-hidden />}{t.trim()}</span>
              ))}
            </p>
            <div className="center" {...ed(editing, "hero.cta", "text")}>
              <Waitlist label={doc.hero.cta} href="/#shop" />
            </div>
          </div>
        </section>

        {!editing && <Featured doc={doc} />}
        <Design doc={doc} editing={editing} />
        <Shop doc={doc} editing={editing} />
        {!editing && <Film />}
        {!editing && doc.shop.price && <Value price={doc.shop.price} />}
        <Why doc={doc} editing={editing} />
        {!editing && <><Skin /><Made /></>}
        <Demos doc={doc} editing={editing} />
        {doc.sections.map((s, si) => (editing || s.cards.some((c) => c.media)) && <Carousel key={si} doc={doc} si={si} editing={editing} />)}
        <Specs doc={doc} editing={editing} />
        {!editing && <TrustStrip />}
        {!editing && <FaqHome doc={source} />}
        </>}

        <section className="fine">
          {doc.fine.map((f, i) => <p key={i} {...ed(editing, `fine.${i}`, "long", "fine", i)}>{f}</p>)}
        </section>
      </main>
      <Track open={track} onClose={closeTrack} />
      <Assist open={chat} onClose={() => setChat(false)} localize={(t) => localText(t, quote, priceCents(source.shop.price) || 0)} />
      {!editing && <Cookies raised={!product && !thanks} />}
      {!editing && <RegionPop raised={!product && !thanks} />}
      {!editing && !product && !thanks && <AssistBar onChat={() => setChat(true)} cta="Shop now" href={sub ? "/#shop" : "#shop"} />}

      <footer className={`foot${!editing && !product && !thanks ? " foot-pad" : ""}`}>
        <p {...ed(editing, "footer.copy", "text")}>{doc.footer.copy}</p>
        {doc.footer.links.map((l, i) => <a key={i} href={l.href} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})} {...ed(editing, `footer.links.${i}`, "link", "footer.links", i)}>{l.label}</a>)}
        {!editing && <div className="foot-s">{SOCIALS.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noopener me">{s.label}</a>)}</div>}
        {!editing && <RegionLink />}
      </footer>
    </div>
    </BasePrice.Provider>
  );
}
