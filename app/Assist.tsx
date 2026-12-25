"use client";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";

type Msg = { role: "user" | "assistant"; content: string; vote?: 1 | -1 };
const HELLO: Msg = { role: "assistant", content: "Hello! How can I help you today?" };
const KEY = "eve_assist";
const I = {
  chat: <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9.5h8M8 12.5h5" /></svg>,
  min: <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 12h12" /></svg>,
  x: <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 6l12 12M18 6L6 18" /></svg>,
  up: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M7 11v9H4v-9zM7 11l4-7c1.5 0 2.5 1 2 3l-1 3h5.5a2 2 0 0 1 2 2.4l-1.3 6A2 2 0 0 1 16.2 20H7" /></svg>,
  copy: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></svg>,
  send: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 19V5M6 11l6-6 6 6" /></svg>,
};

export function AssistBar({ onChat, cta, href }: { onChat: () => void; cta: string; href: string }) {
  return (
    <div className="abar">
      <button type="button" className="abar-chat" onClick={onChat} aria-label="Chat with Eveholm Assist">{I.chat}</button>
      <a className="abar-go" href={href}>{cta}</a>
    </div>
  );
}

export default function Assist({ open, onClose, localize = (t) => t }: { open: boolean; onClose: () => void; localize?: (text: string) => string }) {
  const [msgs, setMsgs] = useState<Msg[]>([HELLO]);
  const [ended, setEnded] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState(false);
  const [copied, setCopied] = useState(-1);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => { try { const s = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (s?.msgs?.length) { setMsgs(s.msgs); setEnded(s.ended || null); } } catch {} }, []);
  useEffect(() => { try { sessionStorage.setItem(KEY, JSON.stringify({ msgs, ended })); } catch {} }, [msgs, ended]);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" }); }, [msgs, busy, ended, open]);
  useEffect(() => {
    if (!open) { setShown(false); return; }
    track("chat_open");
    const r = requestAnimationFrame(() => setShown(true));
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { cancelAnimationFrame(r); document.body.style.overflow = prev; };
  }, [open]);
  if (!open) return null;

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const q = text.trim();
    if (!q || busy || ended) return;
    const next: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs(next); setText(""); setBusy(true);
    track("chat_message");
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.slice(1).map(({ role, content }) => ({ role, content })) }) });
      const j = await r.json().catch(() => null);
      setMsgs((m) => [...m, { role: "assistant", content: j?.reply || "Sorry, something went wrong. Try again, or email hello@eveholm.com." }]);
    } catch {
      setMsgs((m) => [...m, { role: "assistant", content: "Sorry, I couldn't connect. Try again in a moment." }]);
    }
    setBusy(false);
  }
  const end = () => { setConfirm(false); setEnded(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })); };
  const restart = () => { setMsgs([HELLO]); setEnded(null); setText(""); };

  return (
    <div className={`amodal${shown ? " in" : ""}`} role="dialog" aria-modal="true" aria-label="Eveholm Assist" onClick={onClose}>
      <div className="asheet" onClick={(e) => e.stopPropagation()}>
        <div className="ahead">
          <button type="button" onClick={onClose} aria-label="Minimize chat">{I.min}</button>
          <p>Eveholm Assist</p>
          {!ended ? <button type="button" onClick={() => setConfirm(true)} aria-label="End chat">{I.x}</button> : <span />}
        </div>
        <div className="alist" ref={list}>
          {msgs.map((m, i) => m.role === "user" ? (
            <div key={i} className="amsg me">{m.content}</div>
          ) : (
            <div key={i} className="ablock">
              <div className="amsg">{localize(m.content)}</div>
              <div className="atools">
                <button type="button" className={m.vote === 1 ? "on" : ""} aria-label="Helpful" onClick={() => setMsgs((l) => l.map((x, k) => k === i ? { ...x, vote: x.vote === 1 ? undefined : 1 } : x))}>{I.up}</button>
                <button type="button" className={`dn${m.vote === -1 ? " on" : ""}`} aria-label="Not helpful" onClick={() => setMsgs((l) => l.map((x, k) => k === i ? { ...x, vote: x.vote === -1 ? undefined : -1 } : x))}>{I.up}</button>
                <button type="button" aria-label="Copy" onClick={() => navigator.clipboard?.writeText(localize(m.content)).then(() => { setCopied(i); setTimeout(() => setCopied(-1), 1200); })}>{copied === i ? <small>Copied</small> : I.copy}</button>
              </div>
            </div>
          ))}
          {busy && <div className="amsg atyping" aria-label="Typing"><i /><i /><i /></div>}
          {ended && (
            <>
              <div className="amsg">You have ended the chat. Re-open the chat to start a new session.</div>
              <p className="aended"><span>{ended}</span>Chat Session Ended</p>
              <button type="button" className="anew" onClick={restart}>Start a new session</button>
            </>
          )}
        </div>
        {!ended && (
          <form className="aform" onSubmit={send}>
            <p className="adisc">This is an AI assistant, mistakes may occur.</p>
            <div className="ainput">
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask Eveholm anything" maxLength={800} aria-label="Message" />
              <button type="submit" disabled={!text.trim() || busy} aria-label="Send">{I.send}</button>
            </div>
          </form>
        )}
        {confirm && (
          <div className="aconfirm" onClick={() => setConfirm(false)}>
            <div onClick={(e) => e.stopPropagation()}>
              <p>End chat?</p>
              <div><button type="button" onClick={end}>Yes</button><button type="button" onClick={() => setConfirm(false)}>No</button></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
