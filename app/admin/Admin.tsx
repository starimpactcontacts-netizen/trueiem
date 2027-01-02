"use client";
import { useEffect, useState } from "react";
import Site, { type EditTarget } from "../Site";
import Logo from "../Logo";
import { type Doc, type Media, SB_URL, SB_KEY, getAt, setAt, templateFor } from "@/lib/content";

const H = { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` };

async function rpc(fn: string, body: object) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { ...H, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error(j?.message || "Request failed");
  return j;
}

export default function Admin({ initial }: { initial: Doc }) {
  const [pw, setPw] = useState("");
  const [key, setKey] = useState<string | null>(null);
  const [doc, setDoc] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [target, setTarget] = useState<EditTarget | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [pwSheet, setPwSheet] = useState(false);
  const [orders, setOrders] = useState<any[] | null>(null);
  const [creators, setCreators] = useState<any[] | null>(null);
  const [signups, setSignups] = useState<any[] | null>(null);
  const [stats, setStats] = useState<any | null>(null);
  const [range, setRange] = useState(7);
  const [hide, setHide] = useState(true);
  useEffect(() => { try { localStorage.setItem("eve_owner", "1"); } catch {} }, []);
  async function loadStats(d = range, h = hide) {
    try { const r = await rpc("eve_stats", { pw, days: d, hide: h ? ["SE", "IN"] : [] }); setStats(r || {}); } catch (err: any) { setMsg(err.message); }
  }

  useEffect(() => {
    let saved = "";
    try { saved = sessionStorage.getItem("eve_pw") || ""; } catch {}
    if (saved) login(saved, true);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  async function login(p: string, quiet = false) {
    setBusy(true); setMsg("");
    try {
      const k = await rpc("eve_login", { pw: p });
      if (!k) { if (!quiet) setMsg("Wrong password."); return; }
      setPw(p); setKey(k);
      try { sessionStorage.setItem("eve_pw", p); } catch {}
    } catch (e: any) { if (!quiet) setMsg(e.message); }
    finally { setBusy(false); }
  }

  function update(p: string, v: unknown) { setDoc((d) => setAt(d, p, v)); setDirty(true); }

  function listOp(op: "add" | "up" | "down" | "del") {
    if (!target?.list || target.i == null) return;
    const arr = [...(getAt(doc, target.list) as unknown[])];
    const i = target.i;
    if (op === "add") arr.splice(i + 1, 0, structuredClone(templateFor(target.list)));
    if (op === "up" && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
    if (op === "down" && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
    if (op === "del") { if (arr.length <= 1) { setMsg("Can't delete the last one. Replace it instead."); return; } arr.splice(i, 1); }
    update(target.list, arr);
    setTarget(null);
  }

  async function publish() {
    setBusy(true); setMsg("");
    try {
      const ok = await rpc("eve_save", { pw, content: doc });
      if (!ok) throw new Error("Not saved. Log in again.");
      setDirty(false); setMsg("Published.");
    } catch (e: any) { setMsg(e.message); }
    finally { setBusy(false); }
  }

  if (!key) {
    return (
      <div className="adm-login">
        <p className="logo"><Logo /></p>
        <form onSubmit={(e) => { e.preventDefault(); login(String(new FormData(e.currentTarget).get("pw") || "")); }}>
          <input name="pw" type="password" placeholder="Password" autoFocus aria-label="Password" />
          <button className="pill" disabled={busy}>{busy ? "…" : "Log in"}</button>
        </form>
        {msg && <p className="adm-msg">{msg}</p>}
      </div>
    );
  }

  return (
    <>
      <Site doc={doc} editing onEdit={(t) => { setMsg(""); setTarget(t); }} />
      <div className="adm-bar">
        <span>{msg || (dirty ? "Unpublished changes" : "Double-tap anything to edit")}</span>
        <button onClick={() => loadStats()} className="adm-ghost">Stats</button>
        <button onClick={async () => { try { setOrders(await rpc("eve_orders_list", { pw })); } catch (err: any) { setMsg(err.message); } }} className="adm-ghost">Orders</button>
        <button onClick={async () => { try { setCreators(await rpc("eve_creators_list", { pw })); } catch (err: any) { setMsg(err.message); } }} className="adm-ghost">Creators</button>
        <button onClick={async () => { try { setSignups(await rpc("eve_signups", { pw })); } catch (err: any) { setMsg(err.message); } }} className="adm-ghost">Emails</button>
        <button onClick={() => setPwSheet(true)} className="adm-ghost">Password</button>
        <button className="pill sm" disabled={!dirty || busy} onClick={publish}>{busy ? "…" : "Publish"}</button>
      </div>
      {target && (
        <Sheet onClose={() => setTarget(null)}>
          <Editor key={target.p} target={target} doc={doc} upKey={key} update={update} close={() => setTarget(null)} />
          {target.list && (
            <div className="adm-list">
              <button onClick={() => listOp("add")}>Add after</button>
              <button onClick={() => listOp("up")}>Move back</button>
              <button onClick={() => listOp("down")}>Move forward</button>
              <button className="danger" onClick={() => listOp("del")}>Delete</button>
            </div>
          )}
          {msg && <p className="adm-msg">{msg}</p>}
        </Sheet>
      )}
      {stats && (
        <Sheet onClose={() => setStats(null)}>
          <div className="st">
            <div className="st-top">
              <p className="adm-oh">Visitors</p>
              <div className="st-r">{[1, 7, 30, 90].map((d) => <button key={d} className={range === d ? "on" : ""} onClick={() => { setRange(d); loadStats(d, hide); }}>{d === 1 ? "24h" : `${d}d`}</button>)}</div>
            </div>
            <label className="st-h"><input type="checkbox" checked={hide} onChange={(e) => { setHide(e.target.checked); loadStats(range, e.target.checked); }} /> Hide Sweden and India</label>
            <div className="st-k">
              <div><b>{stats.live ?? 0}</b><small>Live now</small></div>
              <div><b>{stats.visitors ?? 0}</b><small>Visitors</small></div>
              <div><b>{stats.visits ?? 0}</b><small>Visits</small></div>
              <div><b>{stats.pageviews ?? 0}</b><small>Page views</small></div>
            </div>
            {stats.daily?.length > 0 && (() => { const mx = Math.max(1, ...stats.daily.map((x: any) => x.v)); return (
              <div className="st-ch">{stats.daily.map((x: any) => <span key={x.d} title={`${x.d}: ${x.v} visitors, ${x.p} views`}><i style={{ height: `${(x.v / mx) * 100}%` }} /></span>)}</div>
            ); })()}
            {stats.funnel && (
              <div className="st-l"><p>Funnel (visitors)</p>
                {[["visitors", "Visited"], ["product_view", "Viewed a model"], ["buy_click", "Tapped Buy now"], ["crypto_start", "Opened crypto"], ["crypto_reserved", "Asked to pay with crypto"], ["purchase", "Paid (card)"]].map(([k, l]) => <div key={k}><span>{l}</span><b>{stats.funnel[k] ?? 0}</b></div>)}
              </div>
            )}
            {[["countries", "Countries"], ["cities", "Cities"], ["pages", "Pages"], ["refs", "Sources"], ["devices", "Devices"], ["browsers", "Browsers"], ["events", "Actions"]].map(([k, l]) => (stats[k]?.length ? (
              <div key={k} className="st-l"><p>{l}</p>{stats[k].map((x: any) => <div key={x.k}><span>{x.k}</span><b>{x.n}</b></div>)}</div>
            ) : null))}
            {stats.consent && <p className="adm-on">Cookie consent: {stats.consent.yes} accepted, {stats.consent.no} without cookies (counted anonymously).</p>}
          </div>
        </Sheet>
      )}
      {signups && (
        <Sheet onClose={() => setSignups(null)}>
            <p className="adm-oh">Email signups ({signups.length})</p>
            {signups.length === 0 ? <p className="adm-on">No signups yet.</p> : <button className="adm-ghost" onClick={async () => { try { await navigator.clipboard.writeText(signups.map((x) => x.email).join("\n")); setMsg("Emails copied."); } catch { setMsg("Couldn't copy. Select them by hand."); } }}>Copy all</button>}
            {signups.map((x) => <p key={x.email} className="adm-on">{x.email} · {String(x.source || "").replace("landing:", "")} · {new Date(x.at).toLocaleDateString("en-GB")}</p>)}
        </Sheet>
      )}
      {creators && (
        <Sheet onClose={() => setCreators(null)}>
          <div className="adm-orders">
            <p className="adm-oh">Creators ({creators.length})</p>
            <p className="adm-on">A commission is ready to pay 14 days after you mark its order delivered. Mark returned or refunded orders as cancelled, so they aren&apos;t paid. Send the money yourself, then mark it paid here.</p>
            {creators.length === 0 && <p className="adm-on">No creators yet.</p>}
            {creators.map((c) => (
              <div key={c.code} className="adm-o">
                <p><b>{c.code}</b> · {c.email}{c.link ? ` · ${c.link}` : ""}{c.active ? "" : " · switched off"}</p>
                <p>{c.payout_to ? `${c.payout_method === "usdt" ? "USDT on Solana" : "PayPal"}: ${c.payout_to}` : "No payout details yet"}</p>
                {c.sales.map((s: any) => (
                  <p key={s.ref}>{s.ref} · ${Number(s.usd).toFixed(2)} · {s.state} {s.state === "ready" && <button className="pill sm" onClick={async () => {
                    if (!confirm(`Mark $${Number(s.usd).toFixed(2)} for ${s.ref} as paid to ${c.code}? Do this after you've sent the money.`)) return;
                    try { if (!await rpc("eve_creator_paid", { pw, order_ref: s.ref })) throw new Error("Not changed."); setCreators(await rpc("eve_creators_list", { pw })); } catch (err: any) { setMsg(err.message); }
                  }}>Mark paid</button>}</p>
                ))}
                <button className="adm-ghost" onClick={async () => {
                  if (c.active && !confirm(`Switch off ${c.code}? New orders with it earn nothing.`)) return;
                  try { await rpc("eve_creator_active", { pw, creator_code: c.code, is_on: !c.active }); setCreators(await rpc("eve_creators_list", { pw })); } catch (err: any) { setMsg(err.message); }
                }}>{c.active ? "Switch off" : "Switch on"}</button>
              </div>
            ))}
          </div>
        </Sheet>
      )}
      {orders && (
        <Sheet onClose={() => setOrders(null)}>
          <div className="adm-orders">
            <p className="adm-oh">Orders ({orders.length})</p>
            <p className="adm-on">Card orders appear here once the buyer reaches the thank-you page or tracks the order. Stripe has every card payment (order numbers start with EH). For USDT orders, marking one paid emails the buyer, and so does saving the tracking number.</p>
            {orders.length === 0 && <p className="adm-on">No orders yet.</p>}
            {orders.map((o) => (
              <div key={o.ref} className="adm-o">
                <p><b>{o.ref}</b> · {o.method === "card" ? `${Number(o.amount).toFixed(2)} ${(o.currency || "usd").toUpperCase()} card` : `${Number(o.amount).toFixed(2)} USDT (${o.network})`} · {new Date(o.created_at).toLocaleString()}</p>
                <p>{o.model}{o.build ? `, ${o.build}` : ""}{o.delivery ? ` · ${o.delivery === "air" ? "Air freight" : "Sea freight"}` : ""}</p>
                <p>{[o.name, o.email, o.phone].filter(Boolean).join(" · ")}</p>
                <p>{[o.address?.line1, o.address?.line2, o.address?.city, o.address?.state, o.address?.postal_code, o.address?.country].filter(Boolean).join(", ")}</p>
                <select value={o.status} onChange={async (e) => {
                  const st = e.target.value;
                  if (st === "paid" && o.method !== "card" && !confirm(`Mark ${o.ref} as paid? The buyer gets an email that ${Number(o.amount).toFixed(2)} USDT arrived.`)) return;
                  try { await rpc("eve_order_status", { pw, order_ref: o.ref, new_status: st }); setOrders((l) => l!.map((x) => x.ref === o.ref ? { ...x, status: st } : x)); } catch (err: any) { setMsg(err.message); }
                }}>
                  {["awaiting_payment", "reserved", "paid", "shipped", "out_for_delivery", "delivered", "cancelled"].map((x) => <option key={x} value={x}>{x.replace(/_/g, " ")}</option>)}
                </select>
                <form className="adm-ship" onSubmit={async (e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  const v = { carrier: String(f.get("carrier") || ""), tracking_number: String(f.get("num") || ""), tracking_url: String(f.get("url") || "") };
                  try { await rpc("eve_order_ship", { pw, order_ref: o.ref, ...v }); setOrders((l) => l!.map((x) => x.ref === o.ref ? { ...x, ...v, status: ["awaiting_payment", "paid"].includes(x.status) ? "shipped" : x.status } : x)); setMsg(`Tracking saved for ${o.ref}.`); } catch (err: any) { setMsg(err.message); }
                }}>
                  <input name="carrier" placeholder="Carrier" defaultValue={o.carrier || ""} />
                  <input name="num" placeholder="Tracking number" defaultValue={o.tracking_number || ""} />
                  <input name="url" placeholder="Tracking link (https://…)" defaultValue={o.tracking_url || ""} />
                  <button className="pill sm">Save tracking</button>
                </form>
              </div>
            ))}
          </div>
        </Sheet>
      )}
      {pwSheet && (
        <Sheet onClose={() => setPwSheet(false)}>
          <form className="adm-form" onSubmit={async (e) => {
            e.preventDefault();
            const np = String(new FormData(e.currentTarget).get("np") || "");
            try {
              const ok = await rpc("eve_set_password", { pw, new_pw: np });
              if (!ok) throw new Error("Not changed.");
              setPw(np); try { sessionStorage.setItem("eve_pw", np); } catch {}
              setMsg("Password changed."); setPwSheet(false);
            } catch (err: any) { setMsg(err.message); }
          }}>
            <label>New password<input name="np" type="password" minLength={8} required /></label>
            <button className="pill">Change password</button>
          </form>
        </Sheet>
      )}
    </>
  );
}

function Sheet({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="adm-sheet-bg" onClick={onClose}>
      <div className="adm-sheet" onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}

function Editor({ target, doc, upKey, update, close }: { target: EditTarget; doc: Doc; upKey: string; update: (p: string, v: unknown) => void; close: () => void }) {
  const cur = getAt(doc, target.p);
  const [val, setVal] = useState<any>(cur);
  const [up, setUp] = useState("");

  if (target.t === "media") {
    const m = cur as Media;
    async function onFile(f: File | undefined) {
      if (!f) return;
      const kind = f.type.startsWith("video/") ? "video" : f.type.startsWith("image/") ? "image" : null;
      if (!kind) { setUp("Pick a photo or a video."); return; }
      if (f.size > 50 * 1024 * 1024) { setUp("That file is over 50 MB. Export a smaller version."); return; }
      setUp("Uploading…");
      const name = `${upKey}/${Date.now()}-${f.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const r = await fetch(`${SB_URL}/storage/v1/object/eve/${name}`, { method: "POST", headers: { ...H, "Content-Type": f.type, "x-upsert": "false" }, body: f });
      if (!r.ok) { setUp("Upload failed. Try again."); return; }
      update(target.p, { url: `${SB_URL}/storage/v1/object/public/eve/${name}`, kind });
      close();
    }
    return (
      <div className="adm-form">
        {m && (m.kind === "video" ? <video className="adm-prev" src={m.url} muted autoPlay loop playsInline /> : <img className="adm-prev" src={m.url} alt="" />)}
        <label className="pill file">
          {m ? "Replace photo or video" : "Add photo or video"}
          <input type="file" accept="image/*,video/*" onChange={(e) => onFile(e.target.files?.[0])} hidden />
        </label>
        {m && <button className="adm-ghost" onClick={() => { update(target.p, null); close(); }}>Remove</button>}
        {up && <p className="adm-msg">{up}</p>}
      </div>
    );
  }

  if (target.t === "link") {
    return (
      <form className="adm-form" onSubmit={(e) => { e.preventDefault(); update(target.p, val); close(); }}>
        <label>Text<input value={val.label} onChange={(e) => setVal({ ...val, label: e.target.value })} autoFocus /></label>
        <label>Link<input value={val.href} onChange={(e) => setVal({ ...val, href: e.target.value })} placeholder="https://" /></label>
        <button className="pill">Done</button>
      </form>
    );
  }

  return (
    <form className="adm-form" onSubmit={(e) => { e.preventDefault(); update(target.p, val); close(); }}>
      {target.t === "long"
        ? <textarea value={val} onChange={(e) => setVal(e.target.value)} rows={5} autoFocus />
        : <input value={val} onChange={(e) => setVal(e.target.value)} autoFocus />}
      <button className="pill">Done</button>
    </form>
  );
}
