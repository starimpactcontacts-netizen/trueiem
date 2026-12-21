"use client";
import { useEffect, useRef, useState } from "react";
import type { Doc, Media } from "@/lib/content";
import Waitlist from "./Waitlist";
import Logo from "./Logo";

export type EditKind = "text" | "long" | "media" | "link";
export type EditTarget = { p: string; t: EditKind; list?: string; i?: number };

type Props = { doc: Doc; editing?: boolean; onEdit?: (t: EditTarget) => void };

function ed(editing: boolean | undefined, p: string, t: EditKind, list?: string, i?: number) {
  if (!editing) return {};
  return { "data-p": p, "data-t": t, ...(list ? { "data-list": list, "data-i": String(i) } : {}) };
}

function MediaView({ m, editing, className }: { m: Media; editing?: boolean; className?: string }) {
  if (m?.kind === "video") return <video className={className} src={m.url} autoPlay muted loop playsInline />;
  if (m?.kind === "image") return <img className={className} src={m.url} alt="" />;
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
      <div {...ed(editing, "hero.over.cta", "text")}><Waitlist label={o.cta} hero /></div>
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

function Design({ doc, editing }: { doc: Doc; editing?: boolean }) {
  const d = doc.design;
  const ref = useRef<HTMLDivElement>(null);
  const active = Math.min(useActive(ref), d.cards.length - 1);
  return (
    <section className="feat">
      <div className="feat-head">
        <h2 {...ed(editing, "design.title", "text")}>{d.title}</h2>
        <p className="body" {...ed(editing, "design.body", "long")}>{d.body}</p>
      </div>
      <div className="rail" ref={ref}>
        {d.cards.map((c, i) => (
          <div className="card white" key={i} {...ed(editing, `design.cards.${i}.media`, "media", "design.cards", i)}>
            <MediaView m={c.media} editing={editing} className="card-m contain" />
          </div>
        ))}
      </div>
      <div className="thumbs">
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
        <Waitlist label={d.cta} />
      </div>
    </section>
  );
}

function Specs({ doc, editing }: { doc: Doc; editing?: boolean }) {
  const s = doc.specs;
  const [open, setOpen] = useState(false);
  return (
    <section className="specs">
      <h2 {...ed(editing, "specs.title", "text")}>{s.title}</h2>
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

const Icon = {
  menu: <svg width="26" height="26" viewBox="0 0 26 26"><path d="M3 8h20M3 18h20" stroke="currentColor" strokeWidth="1.6" /></svg>,
  search: <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M15.5 15.5l6 6" stroke="currentColor" strokeWidth="1.6" /></svg>,
  user: <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M3 22c1-5 4.5-7.5 9-7.5s8 2.5 9 7.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>,
  bag: <svg width="24" height="26" viewBox="0 0 24 26"><rect x="3" y="7" width="18" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M8 9V5a4 4 0 018 0v4" fill="none" stroke="currentColor" strokeWidth="1.5" /><text x="12" y="20.5" fontSize="9" textAnchor="middle" fill="currentColor">0</text></svg>,
  x: <svg width="18" height="18" viewBox="0 0 18 18"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.4" /></svg>,
};

export default function Site({ doc, editing, onEdit }: Props) {
  const [bar, setBar] = useState(true);
  const [menu, setMenu] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => {
      const h = document.querySelector(".hero-m") as HTMLElement | null;
      const nav = document.querySelector(".nav") as HTMLElement | null;
      setSolid(!!h && !!nav && h.getBoundingClientRect().bottom <= nav.offsetHeight);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);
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

  const joinHref = "#join";
  return (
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
          <a href="/admin" aria-label="Account">{Icon.user}</a>
          <a href={joinHref} aria-label="Waitlist">{Icon.bag}</a>
        </div>
      </header>

      {menu && (
        <div className="drawer" onClick={() => setMenu(false)}>
          <div className="drawer-in" onClick={(e) => e.stopPropagation()}>
            <button className="drawer-x" aria-label="Close" onClick={() => setMenu(false)}>{Icon.x}</button>
            <a href={joinHref} onClick={() => setMenu(false)}>{doc.hero.cta}</a>
            {doc.footer.links.map((l, i) => <a key={i} href={l.href} onClick={() => setMenu(false)}>{l.label}</a>)}
          </div>
        </div>
      )}

      <main>
        <section className="hero">
          {doc.hero.clips?.length ? (
            <div className="hero-m" {...ed(editing, `hero.clips.${reelIdx}`, "media", "hero.clips", reelIdx)}>
              <HeroReel clips={doc.hero.clips} editing={editing} onActive={setReelIdx} />
              <HeroOver doc={doc} editing={editing} />
            </div>
          ) : (
            <div className="hero-m" {...ed(editing, "hero.media", "media")}>
              <MediaView m={doc.hero.media} editing={editing} className="fill" />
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
              <Waitlist label={doc.hero.cta} />
            </div>
          </div>
        </section>

        {doc.sections.map((_, si) => <Carousel key={si} doc={doc} si={si} editing={editing} />)}
        <Design doc={doc} editing={editing} />
        <Specs doc={doc} editing={editing} />

        <section className="fine">
          {doc.fine.map((f, i) => <p key={i} {...ed(editing, `fine.${i}`, "long", "fine", i)}>{f}</p>)}
        </section>
      </main>

      <footer className="foot">
        <nav className="foot-links">
          {doc.footer.links.map((l, i) => <a key={i} href={l.href} {...ed(editing, `footer.links.${i}`, "link", "footer.links", i)}>{l.label}</a>)}
        </nav>
        <div className="foot-social">
          <p {...ed(editing, "footer.socialNote", "text")}>{doc.footer.socialNote}</p>
          <div>
            {doc.footer.socials.map((l, i) => <a key={i} href={l.href} target="_blank" rel="noreferrer" {...ed(editing, `footer.socials.${i}`, "link", "footer.socials", i)}>{l.label}</a>)}
          </div>
          <p className="copy" {...ed(editing, "footer.copy", "text")}>{doc.footer.copy}</p>
        </div>
      </footer>
    </div>
  );
}
