"use client";
import { useEffect, useState } from "react";
import { getBy, setBy } from "@/lib/by";
import { checkCode } from "./actions";

// Optional creator code at checkout. Filled in by itself when the visitor came through a creator's link.
export default function CreatorCode({ onChange }: { onChange?: (code: string) => void }) {
  const [code, setCode] = useState("");
  const [open, setOpen] = useState(false);
  const [v, setV] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { setCode(getBy()); }, []);
  const use = (c: string) => { setBy(c); setCode(c); setV(""); setMsg(""); setOpen(false); onChange?.(c); };
  async function add() {
    if (busy || !v.trim()) return;
    setBusy(true); setMsg("");
    const c = await checkCode(v).catch(() => null);
    setBusy(false);
    if (c) use(c); else setMsg(c === "" ? "We don't know that code. Check the spelling." : "Couldn't check the code. Try again.");
  }
  return (
    <div className="ccode">
      <input type="hidden" name="creator" value={code} />
      {code ? <p>Creator code {code} added. <button type="button" onClick={() => use("")}>Remove</button><small>{code} earns a commission from us. Your price stays the same.</small></p>
        : !open ? <button type="button" onClick={() => setOpen(true)}>Have a creator code?</button>
        : <>
          <div className="ccode-r">
            <input value={v} onChange={(e) => { setV(e.target.value); setMsg(""); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} placeholder="Creator code" aria-label="Creator code" autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={20} autoFocus />
            <button type="button" onClick={add} disabled={busy}>{busy ? "Checking…" : "Add"}</button>
          </div>
          {msg && <p className="cko-e" role="alert">{msg}</p>}
        </>}
    </div>
  );
}
