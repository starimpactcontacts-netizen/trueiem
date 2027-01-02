"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { modelsOf, type Doc } from "@/lib/content";
import { money } from "@/lib/regions";
import { removeFromBag, toggleWish, useBag, type BagItem } from "@/lib/bag";
import { fmt, useItemQuote } from "./Region";
import { AIR, priced, showBuild, usd } from "@/lib/pricing";
import Logo from "./Logo";

export type BagTab = "bag" | "wish";
type Props = { tab: BagTab | null; onTab: (t: BagTab) => void; onClose: () => void; onMenu: () => void; doc: Doc; icons: { menu: ReactNode; search: ReactNode; x: ReactNode }; buy: (item: BagItem, total: string) => ReactNode };

const key = (x: BagItem) => `${x.slug}|${x.build}`;
function useTotal(doc: Doc, x?: { slug: string; build: string; delivery: "sea" | "air" }) {
  const p = priced(doc, x?.slug || "", x?.build);
  const q = useItemQuote(x?.slug || "", p);
  return x?.delivery === "air" ? (q?.amount && q.currency !== "usd" ? money(q, q.amount + (q.air || 0)) : usd(p.total + AIR)) : fmt(q, p.usd);
}
function Total({ doc, x }: { doc: Doc; x: BagItem }) { return <>{useTotal(doc, x)}</>; }

export default function BagPanel({ tab, onTab, onClose, onMenu, doc, icons, buy }: Props) {
  const open = tab !== null;
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  const [top, setTop] = useState(0);
  const [last, setLast] = useState<BagTab>("bag");
  const [pick, setPick] = useState("");
  const close = useRef<HTMLButtonElement>(null);
  const saved = useBag();
  const models = modelsOf(doc);
  const s = doc.shop;
  const find = (slug: string) => models.find((m) => m.slug === slug);
  const photo = (slug: string) => { const p = find(slug)?.photos.find((x) => x?.kind === "image"); return p ? p.url : ""; };
  const items = saved.bag.filter((x) => find(x.slug));
  const wish = saved.wish.filter(find);
  const now = tab || last;
  const chosen = items.find((x) => key(x) === pick) || items[0];
  const due = useTotal(doc, chosen);

  useEffect(() => { if (tab) setLast(tab); }, [tab]);
  useEffect(() => {
    if (!open) { setShown(false); const t = setTimeout(() => setMounted(false), 320); return () => clearTimeout(t); }
    // Starts where the header is, so the logo stays in place.
    setTop(Math.max(0, document.querySelector(".nav")?.getBoundingClientRect().top || 0));
    setMounted(true);
    const from = document.activeElement as HTMLElement | null;
    const r = requestAnimationFrame(() => requestAnimationFrame(() => { setShown(true); close.current?.focus({ preventScroll: true }); }));
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => { cancelAnimationFrame(r); document.body.style.overflow = prev; window.removeEventListener("keydown", esc); from?.focus?.({ preventScroll: true }); };
  }, [open, onClose]);
  if (!mounted) return null;

  const empty = now === "bag" ? !items.length : !wish.length;
  return (
    <div className={`bg${shown ? " in" : ""}`} style={{ ["--bt" as string]: `${top}px` }}>
      <div className="bg-shade" onClick={onClose} />
      <div className="bg-p" role="dialog" aria-modal="true" aria-label={now === "bag" ? "Shopping bag" : "Wishlist"}>
        <div className="bg-top">
          <div className="nav-l"><button type="button" aria-label="Menu" onClick={onMenu}>{icons.menu}</button><button type="button" aria-label="Search" onClick={onMenu}>{icons.search}</button></div>
          <a href="/" className="logo" aria-label={doc.brand}>{doc.logo ? <img src={doc.logo.url} alt={doc.brand} /> : <Logo />}</a>
          <div className="nav-r"><button type="button" ref={close} aria-label="Close" onClick={onClose}>{icons.x}</button></div>
        </div>
        <div className="bg-tabs" role="tablist" data-on={now}>
          <button type="button" role="tab" id="bt-bag" aria-controls="bt-panel" aria-selected={now === "bag"} onClick={() => onTab("bag")}>Bag<sup>{items.length}</sup></button>
          <button type="button" role="tab" id="bt-wish" aria-controls="bt-panel" aria-selected={now === "wish"} onClick={() => onTab("wish")}>Wishlist<sup>{wish.length}</sup></button>
        </div>
        <div className="bg-b" role="tabpanel" id="bt-panel" aria-labelledby={now === "bag" ? "bt-bag" : "bt-wish"} key={now}>
          {empty && (
            <div className="bg-e">
              <p>{now === "bag" ? "There’s nothing in your bag yet." : "There’s nothing in your wishlist yet."}</p>
              <a href="/#shop" className="bg-go" onClick={onClose}>Continue shopping</a>
            </div>
          )}
          {!empty && now === "bag" && (
            <>
              <ul className="bg-l">
                {items.map((x) => {
                  const m = find(x.slug)!, on = x === chosen;
                  // Options that are no longer sold drop out here, as they do from the price.
                  const shown = showBuild(priced(doc, x.slug, x.build).build);
                  const href = `/shop/${x.slug}?${new URLSearchParams({ build: x.build, delivery: x.delivery })}`;
                  return (
                    <li key={key(x)} className={items.length > 1 && on ? "on" : ""}>
                      <a href={href} className="bg-i" tabIndex={-1} aria-hidden>{photo(x.slug) && <img src={photo(x.slug)} alt="" />}</a>
                      <div className="bg-t">
                        <p className="bg-n"><a href={href}>{m.name}</a><span><Total doc={doc} x={x} /></span></p>
                        {shown && <p>{shown}</p>}
                        <p>{x.delivery === "air" ? "Air freight, 2–3 weeks" : "Sea freight, 3–4 weeks, free"}</p>
                        <p className="bg-a">
                          <a href={href}>Edit</a>
                          <button type="button" onClick={() => removeFromBag(x)} aria-label={`Remove ${m.name}${shown ? `, ${shown}` : ""}`}>Remove</button>
                          {items.length > 1 && <label><input type="radio" name="bag-pick" checked={on} onChange={() => setPick(key(x))} />{on ? "Checking out" : "Check out this one"}</label>}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="bg-f">
                {items.length > 1 && <p className="bg-h">Each companion ships as its own order. Pick one to check out, the rest stay in your bag.</p>}
                {buy(chosen, due)}
              </div>
            </>
          )}
          {!empty && now === "wish" && (
            <ul className="bg-l">
              {wish.map((slug) => (
                <li key={slug}>
                  <a href={`/shop/${slug}`} className="bg-i" tabIndex={-1} aria-hidden>{photo(slug) && <img src={photo(slug)} alt="" />}</a>
                  <div className="bg-t">
                    <p className="bg-n"><a href={`/shop/${slug}`}>{find(slug)!.name}</a><span>{s.price ? <Total doc={doc} x={{ slug, build: "", delivery: "sea" }} /> : s.status}</span></p>
                    <p className="bg-a"><a href={`/shop/${slug}`}>Choose options</a><button type="button" onClick={() => toggleWish(slug)} aria-label={`Remove ${find(slug)!.name} from wishlist`}>Remove</button></p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
