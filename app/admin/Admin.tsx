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
        <button onClick={async () => { try { setOrders(await rpc("eve_orders_list", { pw })); } catch (err: any) { setMsg(err.message); } }} className="adm-ghost">Orders</button>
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
      {orders && (
        <Sheet onClose={() => setOrders(null)}>
          <div className="adm-orders">
            <p className="adm-oh">Orders ({orders.length})</p>
            <p className="adm-on">Card orders appear here once the buyer reaches the thank-you page or tracks the order. Stripe has every card payment (order numbers start with EH).</p>
            {orders.length === 0 && <p className="adm-on">No orders yet.</p>}
            {orders.map((o) => (
              <div key={o.ref} className="adm-o">
                <p><b>{o.ref}</b> · {o.method === "card" ? `$${Number(o.amount).toFixed(2)} card` : `${Number(o.amount).toFixed(2)} USDT (${o.network})`} · {new Date(o.created_at).toLocaleString()}</p>
                <p>{o.model}{o.build ? `, ${o.build}` : ""}</p>
                <p>{[o.name, o.email, o.phone].filter(Boolean).join(" · ")}</p>
                <p>{[o.address?.line1, o.address?.line2, o.address?.city, o.address?.state, o.address?.postal_code, o.address?.country].filter(Boolean).join(", ")}</p>
                <select value={o.status} onChange={async (e) => {
                  const st = e.target.value;
                  try { await rpc("eve_order_status", { pw, order_ref: o.ref, new_status: st }); setOrders((l) => l!.map((x) => x.ref === o.ref ? { ...x, status: st } : x)); } catch (err: any) { setMsg(err.message); }
                }}>
                  {["awaiting_payment", "paid", "shipped", "out_for_delivery", "delivered", "cancelled"].map((x) => <option key={x} value={x}>{x.replace(/_/g, " ")}</option>)}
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
